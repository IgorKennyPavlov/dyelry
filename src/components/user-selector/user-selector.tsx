import { useForm } from "@tanstack/react-form";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
  View,
  Button,
  FlatList,
  ListRenderItemInfo,
  StyleSheet,
  Text,
} from "react-native";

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
      <View style={styles.header}>
        <Text style={styles.headerText}>{t("header.userSelect")}</Text>
        <LangSelector />
      </View>

      <form.Field name="newUser">
        {(field) => (
          <Input
            style={styles.field}
            label={t("label.newUser")}
            value={field.state.value}
            onChange={(val) => field.handleChange(val)}
            onBlur={field.handleBlur}
            name="newUser"
            inputMode="text"
            required
          />
        )}
      </form.Field>
      <View style={{ marginTop: 12 }}>
        <Button title={t("action.add")} onPress={addNewUser} />
      </View>

      <View style={styles.list}>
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

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 64,
    backgroundColor: "#1c357f",
    paddingHorizontal: 12,
  },
  headerText: { color: "#fff", fontSize: 16 },
  field: { marginTop: 20 },
  list: { paddingBottom: 110 },
});
