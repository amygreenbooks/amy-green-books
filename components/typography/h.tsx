import { DetailedHTMLProps, HTMLAttributes } from "react";

import cn from "classnames";

import styles from "./h.module.css";

type HeaderProps = DetailedHTMLProps<
  HTMLAttributes<HTMLHeadingElement>,
  HTMLHeadingElement
>;

export default function Header({
  children,
  component: Component,
  className,
  ...props
}: HeaderProps & { component: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" }) {
  return (
    <Component
      className={cn(styles.h, styles[Component], className, "serif")}
      {...props}
    >
      {children}
    </Component>
  );
}

export const H1 = (props: HeaderProps) => <Header component="h1" {...props} />;
export const H2 = (props: HeaderProps) => <Header component="h2" {...props} />;
export const H3 = (props: HeaderProps) => <Header component="h3" {...props} />;
export const H4 = (props: HeaderProps) => <Header component="h4" {...props} />;
export const H5 = (props: HeaderProps) => <Header component="h5" {...props} />;
export const H6 = (props: HeaderProps) => <Header component="h6" {...props} />;
