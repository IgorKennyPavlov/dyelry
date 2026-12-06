import { Stack } from "expo-router";

import { nestedStackScreenOptions } from "../../../components/nested-stack-header";

const ExerciseDataLayout = () => {
  return (
    <Stack screenOptions={nestedStackScreenOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
};

export default ExerciseDataLayout;
