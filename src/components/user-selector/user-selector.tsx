import { useForm } from "@tanstack/react-form";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { View, Button, FlatList, ListRenderItemInfo, Text } from "react-native";

import { userFormSchema } from "../../global";
import { useUsersStore } from "../../store";
import { Input } from "../forms";
import { UserListItem } from "./user-list-item";
import { USERS } from "../../store/keys";
import { LangSelector } from "../i18n";

export const UserSelector = () => {
  const { t } = useTranslation();
  const { [USERS]: users, addUser } = useUsersStore();

  const form = useForm({
    defaultValues: {
      newUser: "",
    },
  });

  const addNewUser = useCallback(() => {
    const formValues = form.state.values;
    const result = userFormSchema.safeParse(formValues);

    if (!result.success) {
      alert(t("alert.fillRequired"));
      return;
    }

    const newUser = result.data.newUser.trim();

    if (!newUser) {
      alert(t("alert.fillRequired"));
      return;
    }

    if (users[newUser] !== undefined) {
      alert(t("alert.userExists", { newUser }));
      return;
    }

    addUser(newUser);
    form.reset();
  }, [users, form, addUser, t]);

  return (
    <>
      {/*TODO include in stack to use not custom, but stack header?*/}
      <View className="flex-row justify-between items-center h-16 bg-primary px-3">
        <Text className="text-white text-base">{t("header.userSelect")}</Text>
        <LangSelector />
      </View>

      <Input
        form={form}
        name="newUser"
        className="mt-5"
        label={t("label.newUser")}
        inputMode="text"
        required
      />
      <View className="mt-3">
        <Button title={t("action.add")} onPress={addNewUser} />
      </View>

      <View className="pb-[110px]">
        <FlatList
          data={Object.keys(users).sort()}
          renderItem={(props: ListRenderItemInfo<string>) => (
            <UserListItem {...props} />
          )}
        />
      </View>
    </>
  );
};
