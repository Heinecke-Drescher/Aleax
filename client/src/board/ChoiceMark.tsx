import classes from "./ChoiceMark.module.css";

// A small corner triangle on toolbar buttons that open a choice, as drawing programs show it.
export function ChoiceMark() {
  return <span className={classes.mark} aria-hidden />;
}
