// Explicit registry of the tech-stack icons, keyed by their react-icons export
// name. Content from the CMS refers to icons by these names ("SiPython"), and
// object keys survive minification — unlike function .name — so this lookup is
// safe in production builds. Add an icon here to make it available in the CMS.
import type { IconType } from "react-icons";
import {
  SiPython,
  SiSharp,
  SiJavascript,
  SiTypescript,
  SiReact,
  SiFlask,
  SiDotnet,
  SiFastapi,
  SiDocker,
  SiGooglecloud,
  SiGithubactions,
  SiGit,
  SiPostgresql,
  SiMysql,
  SiPandas,
  SiScikitlearn,
  SiLangchain,
  SiPytest,
  SiHtml5,
} from "react-icons/si";
import { GrOracle } from "react-icons/gr";
import { FaAws } from "react-icons/fa";
import { VscAzure } from "react-icons/vsc";
import { TbDatabase, TbServer, TbCode, TbApi } from "react-icons/tb";

export const ICONS: Record<string, IconType> = {
  SiPython,
  SiSharp,
  SiJavascript,
  SiTypescript,
  SiReact,
  SiFlask,
  SiDotnet,
  SiFastapi,
  SiDocker,
  SiGooglecloud,
  SiGithubactions,
  SiGit,
  SiPostgresql,
  SiMysql,
  SiPandas,
  SiScikitlearn,
  SiLangchain,
  SiPytest,
  SiHtml5,
  GrOracle,
  FaAws,
  VscAzure,
  TbDatabase,
  TbServer,
  TbCode,
  TbApi,
};

/** The registry name of an icon component (reverse lookup). */
export function iconKeyOf(icon: IconType | undefined): string | undefined {
  if (!icon) return undefined;
  return Object.keys(ICONS).find((k) => ICONS[k] === icon);
}
