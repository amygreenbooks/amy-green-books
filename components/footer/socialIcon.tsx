"use client";

import posthog from "posthog-js";

interface SocialIconProps {
  svg: string;
  link: string;
  name: string;
}

export default function SocialIcon({ svg, link, name }: SocialIconProps) {
  return (
    <li className="dib ph2 raise">
      <a
        href={link}
        onClick={() =>
          posthog.capture("social_link_clicked", {
            network: name,
            link_url: link,
          })
        }
        target="_blank"
        rel="noreferrer"
        className="link bg-off-white black db relative br-100 pa2"
        aria-label={name}
      >
        <svg
          width="16px"
          height="16px"
          className="db"
          aria-hidden="true"
          focusable="false"
        >
          <use href={`#${svg}`} />
        </svg>
      </a>
    </li>
  );
}
