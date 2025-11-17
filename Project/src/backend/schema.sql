    -- Schema for Wisp backend
    -- PostgreSQL / Supabase compatible

    -- Enable pgcrypto for UUID generation (Supabase DBs usually have this)
    CREATE EXTENSION IF NOT EXISTS pgcrypto;

    -- Enum for wisp status
    DO $$
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'wisp_status') THEN
            CREATE TYPE wisp_status AS ENUM (
                'pending_review',
                'reviewed',
                'sent_to_notion',
                'failed'
            );
        END IF;
    END$$;

    -- Enum for parsed version priority
    DO $$
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'wisp_priority') THEN
            CREATE TYPE wisp_priority AS ENUM ('low','medium','high');
        END IF;
    END$$;

    -- Main table for storing wisps submitted by users
    CREATE TABLE IF NOT EXISTS wisps (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        -- The user id from your auth provider (e.g. Supabase auth.users.id)
        user_id UUID NOT NULL,
        transcript TEXT,
        -- Parsed versions are normalized into a separate table `wisp_parsed_versions` (one row per interpretation)
        -- See `wisp_parsed_versions` table below for structure (title, description, priority, deadline, category, confidence)
        status wisp_status NOT NULL DEFAULT 'pending_review',
        -- Selected parsed version (nullable). This references `wisp_parsed_versions.id` via an ALTER TABLE below.
        selected_parsed_version_id UUID,
        audio_url TEXT,
        notion_page_id TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    -- Optional: If using Supabase Auth (auth.users), you can add a FK constraint.
    -- Uncomment the following line if the auth.users table is available in your DB.
    ALTER TABLE wisps ADD CONSTRAINT fk_wisps_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

    -- Indexes for common queries
    CREATE INDEX IF NOT EXISTS idx_wisps_user_id ON wisps (user_id);
    CREATE INDEX IF NOT EXISTS idx_wisps_status ON wisps (status);
    CREATE INDEX IF NOT EXISTS idx_wisps_created_at ON wisps (created_at DESC);

    -- Normalized parsed versions table
    CREATE TABLE IF NOT EXISTS wisp_parsed_versions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        wisp_id UUID NOT NULL REFERENCES wisps(id) ON DELETE CASCADE,
        idx INTEGER NOT NULL, -- 0-based ordering of interpretations
        title TEXT NOT NULL,
        description TEXT,
        priority wisp_priority NOT NULL DEFAULT 'medium',
        deadline TIMESTAMPTZ,
        category TEXT,
        confidence NUMERIC NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    -- Enforce each wisp has unique interpretation indexes
    CREATE UNIQUE INDEX IF NOT EXISTS uq_wpv_wisp_idx ON wisp_parsed_versions (wisp_id, idx);
    CREATE INDEX IF NOT EXISTS idx_wpv_wisp_id ON wisp_parsed_versions (wisp_id);
    CREATE INDEX IF NOT EXISTS idx_wpv_priority ON wisp_parsed_versions (priority);

    -- Link wisps.selected_parsed_version_id -> wisp_parsed_versions(id)
    ALTER TABLE wisps
        ADD CONSTRAINT fk_wisps_selected_parsed_version
        FOREIGN KEY (selected_parsed_version_id) REFERENCES wisp_parsed_versions(id) ON DELETE SET NULL;

    -- ============================================================================
    -- ROW LEVEL SECURITY (RLS) POLICIES
    -- ============================================================================
    -- Enable RLS to ensure users can only access their own wisps and parsed versions.
    -- This uses Supabase's auth.uid() function to get the current authenticated user.

    -- Enable RLS on both tables
    ALTER TABLE wisps ENABLE ROW LEVEL SECURITY;
    ALTER TABLE wisp_parsed_versions ENABLE ROW LEVEL SECURITY;

    -- Policies for wisps table
    -- Users can only see/edit wisps where user_id matches their auth.uid()
    CREATE POLICY "Users can view their own wisps"
        ON wisps
        FOR SELECT
        TO authenticated
        USING (auth.uid() = user_id);

    CREATE POLICY "Users can insert their own wisps"
        ON wisps
        FOR INSERT
        TO authenticated
        WITH CHECK (auth.uid() = user_id);

    CREATE POLICY "Users can update their own wisps"
        ON wisps
        FOR UPDATE
        TO authenticated
        USING (auth.uid() = user_id)
        WITH CHECK (auth.uid() = user_id);

    CREATE POLICY "Users can delete their own wisps"
        ON wisps
        FOR DELETE
        TO authenticated
        USING (auth.uid() = user_id);

    -- Policies for wisp_parsed_versions table
    -- These check the parent wisp's user_id since parsed_versions doesn't have user_id directly
    CREATE POLICY "Users can view their own parsed versions"
        ON wisp_parsed_versions
        FOR SELECT
        TO authenticated
        USING (
            EXISTS (
                SELECT 1 FROM wisps
                WHERE wisps.id = wisp_parsed_versions.wisp_id
                AND wisps.user_id = auth.uid()
            )
        );

    CREATE POLICY "Users can insert parsed versions for their wisps"
        ON wisp_parsed_versions
        FOR INSERT
        TO authenticated
        WITH CHECK (
            EXISTS (
                SELECT 1 FROM wisps
                WHERE wisps.id = wisp_parsed_versions.wisp_id
                AND wisps.user_id = auth.uid()
            )
        );

    CREATE POLICY "Users can update their own parsed versions"
        ON wisp_parsed_versions
        FOR UPDATE
        TO authenticated
        USING (
            EXISTS (
                SELECT 1 FROM wisps
                WHERE wisps.id = wisp_parsed_versions.wisp_id
                AND wisps.user_id = auth.uid()
            )
        )
        WITH CHECK (
            EXISTS (
                SELECT 1 FROM wisps
                WHERE wisps.id = wisp_parsed_versions.wisp_id
                AND wisps.user_id = auth.uid()
            )
        );

    CREATE POLICY "Users can delete their own parsed versions"
        ON wisp_parsed_versions
        FOR DELETE
        TO authenticated
        USING (
            EXISTS (
                SELECT 1 FROM wisps
                WHERE wisps.id = wisp_parsed_versions.wisp_id
                AND wisps.user_id = auth.uid()
            )
        );
