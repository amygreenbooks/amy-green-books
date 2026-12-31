import Link from "next/link";

import { MenuItem, socialLinks } from "@/lib/siteConfig";

import FooterNewsletter from "./footerNewsletter";
import SocialIcon from "./socialIcon";
import Svg from "./svg";

interface FooterProps {
  mainMenu: MenuItem[];
}

export default function Footer({ mainMenu }: FooterProps) {
  return (
    <>
      <footer className="bg-black ph3 pv4 white">
        <div className="mw7 center pt3">
          <div className="measure center mb4">
            <p className="db center mb4 white f2 fw9 tc serif">
              Amy Lynn Green
            </p>

            <FooterNewsletter />
          </div>

          <nav aria-label="Footer">
            <ul className="mb3 center flex-ns flex-wrap justify-between mw5 tc">
              <li>
                <Link href="/" className="link pv3 db lh-solid">
                  Home
                </Link>
              </li>
              {mainMenu.map(({ title, url }) => (
                <li key={url}>
                  <Link href={url} className="link pv3 db lh-solid">
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="mhn2 tc">
            <SocialIcon
              link={socialLinks.facebook}
              name="Facebook"
              svg="icons-facebook"
            />
            <SocialIcon
              link={socialLinks.instagram}
              name="Instagram"
              svg="icons-instagram"
            />
            <SocialIcon
              link={socialLinks.substack}
              name="Substack"
              svg="icons-substack"
            />
          </ul>
        </div>
      </footer>

      <Svg />
    </>
  );
}
