import { Stack } from "expo-router";

import { nestedStackScreenOptions } from "../../../../components/nested-stack-header";

const TemplateSessionLayout = () => {
  return (
    <Stack screenOptions={nestedStackScreenOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="exercise/[exerciseID]"
        options={{ headerShown: false }}
      />
    </Stack>
  );
};

export default TemplateSessionLayout;
