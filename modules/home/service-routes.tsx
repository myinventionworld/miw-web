import { useTranslation } from "react-i18next";

import { ServiceArt } from "./service-art";
import styles from "./service-routes.module.css";

export function ServiceRoutes({
  onFly,
}: {
  onFly: (to: "backend" | "commerce") => void;
}) {
  const { t } = useTranslation("stations");

  return (
    <div className={styles.routes}>
      <button
        type="button"
        className={styles.route}
        onClick={() => onFly("backend")}
      >
        <ServiceArt shape="knot" />
        <span>{t("backend.nav")}</span>
      </button>
      <button
        type="button"
        className={styles.route}
        onClick={() => onFly("commerce")}
      >
        <ServiceArt shape="globe" />
        <span>{t("commerce.nav")}</span>
      </button>
    </div>
  );
}
