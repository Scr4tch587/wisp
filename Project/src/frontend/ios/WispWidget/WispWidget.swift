//
//  WispWidget.swift
//  WispWidget
//
//  Created by Kai Zhang on 2025-12-05.
//

import WidgetKit
import SwiftUI

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> SimpleEntry {
        SimpleEntry(date: Date())
    }

    func getSnapshot(in context: Context, completion: @escaping (SimpleEntry) -> ()) {
        let entry = SimpleEntry(date: Date())
        completion(entry)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> ()) {
        var entries: [SimpleEntry] = []

        // Generate a timeline consisting of five entries an hour apart, starting from the current date.
        let currentDate = Date()
        for hourOffset in 0 ..< 5 {
            let entryDate = Calendar.current.date(byAdding: .hour, value: hourOffset, to: currentDate)!
            let entry = SimpleEntry(date: entryDate)
            entries.append(entry)
        }

        let timeline = Timeline(entries: entries, policy: .atEnd)
        completion(timeline)
    }
}

struct SimpleEntry: TimelineEntry {
    let date: Date
}

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 3: // RGB (12-bit)
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6: // RGB (24-bit)
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8: // ARGB (32-bit)
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (1, 1, 1, 0)
        }

        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue:  Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}

struct WispWidgetEntryView : View {
    var entry: Provider.Entry

    // Wisp Colors
    let primary = Color(hex: "5c64f6")
    let secondary = Color(hex: "726ef4")
    let tertiary = Color(hex: "6e79f4")
    let background = Color(hex: "F2F0FF")

    var body: some View {
        GeometryReader { geometry in
            let size = min(geometry.size.width, geometry.size.height)
            
            ZStack {
                // Background
                background

                // Wisp Orb Simulation (Static)
                ZStack {
                     // Blob 1
                    Circle()
                        .fill(
                            RadialGradient(
                                gradient: Gradient(stops: [
                                    .init(color: primary.opacity(0.8), location: 0),
                                    .init(color: secondary.opacity(0.5), location: 0.5),
                                    .init(color: tertiary.opacity(0), location: 1)
                                ]),
                                center: .center,
                                startRadius: 0,
                                endRadius: size * 0.4
                            )
                        )
                        .frame(width: size * 0.8, height: size * 0.8)
                        .offset(x: size * 0.1, y: size * 0.1)

                    // Blob 2
                    Circle()
                        .fill(
                            RadialGradient(
                                gradient: Gradient(stops: [
                                    .init(color: secondary.opacity(0.7), location: 0),
                                    .init(color: tertiary.opacity(0.4), location: 0.6),
                                    .init(color: primary.opacity(0), location: 1)
                                ]),
                                center: .center,
                                startRadius: 0,
                                endRadius: size * 0.36
                            )
                        )
                        .frame(width: size * 0.72, height: size * 0.72)
                        .offset(x: -size * 0.05, y: -size * 0.08)

                     // Blob 3
                    Circle()
                        .fill(
                            RadialGradient(
                                gradient: Gradient(stops: [
                                    .init(color: tertiary.opacity(0.6), location: 0),
                                    .init(color: secondary.opacity(0.3), location: 0.5),
                                    .init(color: primary.opacity(0), location: 1)
                                ]),
                                center: .center,
                                startRadius: 0,
                                endRadius: size * 0.32
                            )
                        )
                        .frame(width: size * 0.64, height: size * 0.64)
                        .offset(x: -size * 0.02, y: size * 0.05)
                }
            }
        }
        .widgetURL(URL(string: "wisp://record"))
        .containerBackground(for: .widget) {
            Color(hex: "F2F0FF")
        }
    }
}

struct WispWidget: Widget {
    let kind: String = "WispWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { entry in
            WispWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Wisp")
        .description("Your AI Assistant.")
    }
}

#Preview(as: .systemSmall) {
    WispWidget()
} timeline: {
    SimpleEntry(date: .now)
}
