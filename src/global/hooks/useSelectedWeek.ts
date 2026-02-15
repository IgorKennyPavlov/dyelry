import { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { useCallback, useMemo, useState } from "react";

import { getSessionInterval } from "../helpers";
import { SessionProps } from "../types";

export const useSelectedWeek = (sessions: SessionProps[]) => {
  const getLastMonday = useCallback((date: Date) => {
    const monday = new Date(date);
    monday.setDate(date.getDate() - ((date.getDay() + 6) % 7));
    monday.setHours(0, 0, 0, 0);
    return monday;
  }, []);

  const getWeek = useCallback(
    (targetDate: Date) => {
      const monday = getLastMonday(targetDate);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      sunday.setHours(23, 59, 59, 999);
      const week = sessions.filter((s) => {
        const [start] = getSessionInterval(s);
        return !start || (start > monday && start < sunday);
      });
      return { monday, sunday, weekSessions: week };
    },
    [getLastMonday, sessions],
  );

  const [targetDate, setTargetDate] = useState(() => getLastMonday(new Date()));

  const selectDate = useCallback(
    (_: DateTimePickerEvent, date?: Date) => date && setTargetDate(date),
    [],
  );

  const week = useMemo(() => getWeek(targetDate), [getWeek, targetDate]);

  const shiftWeek = useCallback(
    (direction: number) => {
      setTargetDate((prev) => {
        const lastMonday = getLastMonday(prev);
        lastMonday.setDate(lastMonday.getDate() + 7 * direction);
        return lastMonday;
      });
    },
    [getLastMonday],
  );

  return { week, shiftWeek, selectDate, targetDate };
};
