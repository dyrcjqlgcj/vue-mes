import { $t } from "@/plugins/i18n";
import { abc } from "@/router/enums";

export default {
  path: "/abc",
  redirect: "/abc/index",
  meta: {
    icon: "ep/set-up",
    title: $t("menus.abc"),
    showLink: false,
    rank: abc
  },
  children: [
    {
      path: "/abc/index",
      name: "abc",
      component: () => import("@/views/abc/index.vue"),
      meta: {
        title: $t("menus.abc")
      }
    }
  ]
} satisfies RouteConfigsTable;
