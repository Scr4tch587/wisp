//
//  WispWidgetBundle.swift
//  WispWidget
//
//  Created by Kai Zhang on 2025-12-05.
//

import WidgetKit
import SwiftUI

@main
struct WispWidgetBundle: WidgetBundle {
    var body: some Widget {
        WispWidget()
        WispWidgetControl()
        WispWidgetLiveActivity()
    }
}
