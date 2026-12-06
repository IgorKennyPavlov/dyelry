import { Stack } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { UserSelector } from "../components";
import { useHydrated } from "../global";
import { useUsersStore } from "../store";
import { USERS } from "../store/keys";

import "../global/global.css";
import "../global/i18n/i18n";

const AppLayout = () => {
  const { t } = useTranslation();
  const hydrated = useHydrated();

  const { [USERS]: users } = useUsersStore();

  const activeUser = useMemo(
    () => Object.keys(users).find((key) => users[key]),
    [users],
  );

  if (!hydrated) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text>{t("loading").toUpperCase()}...</Text>
      </View>
    );
  }

  if (!activeUser) {
    return <UserSelector />;
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
};

export default AppLayout;
