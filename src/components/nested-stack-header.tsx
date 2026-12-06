import { Header, getHeaderTitle } from "@react-navigation/elements";
import type { Stack } from "expo-router";
import type { ComponentProps } from "react";
import { Platform } from "react-native";

// The parent tab header already accounts for the status bar inset.
export const nestedStackScreenOptions: ComponentProps<
  typeof Stack
>["screenOptions"] =
  Platform.OS === "android"
    ? {
        header: ({ back, options, route }) => (
          <Header
            back={options.headerBackVisible === false ? undefined : back}
            title={getHeaderTitle(options, route.name)}
            headerStatusBarHeight={0}
            headerStyle={{ height: 56 }}
          />
        ),
      }
    : undefined;
