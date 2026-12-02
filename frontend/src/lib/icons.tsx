import type { IconType } from 'react-icons';
import {
  SiAndroidstudio,
  SiCss,
  SiDocker,
  SiExpress,
  SiFigma,
  SiFlask,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiKotlin,
  SiLinux,
  SiMariadb,
  SiMediapipe,
  SiMysql,
  SiNodedotjs,
  SiNumpy,
  SiOpencv,
  SiOpenjdk,
  SiPandas,
  SiPhp,
  SiPostgresql,
  SiPostman,
  SiPython,
  SiReact,
  SiTailwindcss,
  SiTensorflow,
  SiTypescript,
  SiVite,
} from 'react-icons/si';
import { FaEnvelope, FaGithub, FaGlobe, FaInstagram, FaLinkedin, FaLink } from 'react-icons/fa6';
import { FiCode, FiCpu, FiDatabase, FiLayers, FiMonitor, FiServer, FiTerminal, FiTool } from 'react-icons/fi';

/** Kunci ikon yang bisa dipilih di dashboard admin (Skills → Icon). */
export const SKILL_ICONS: Record<string, { label: string; icon: IconType }> = {
  code: { label: 'Code (umum)', icon: FiCode },
  python: { label: 'Python', icon: SiPython },
  javascript: { label: 'JavaScript', icon: SiJavascript },
  typescript: { label: 'TypeScript', icon: SiTypescript },
  java: { label: 'Java', icon: SiOpenjdk },
  php: { label: 'PHP', icon: SiPhp },
  kotlin: { label: 'Kotlin', icon: SiKotlin },
  react: { label: 'React', icon: SiReact },
  html: { label: 'HTML', icon: SiHtml5 },
  css: { label: 'CSS', icon: SiCss },
  tailwind: { label: 'Tailwind CSS', icon: SiTailwindcss },
  vite: { label: 'Vite', icon: SiVite },
  nodejs: { label: 'Node.js', icon: SiNodedotjs },
  express: { label: 'Express.js', icon: SiExpress },
  flask: { label: 'Flask', icon: SiFlask },
  server: { label: 'Server', icon: FiServer },
  sql: { label: 'SQL', icon: FiDatabase },
  mysql: { label: 'MySQL', icon: SiMysql },
  mariadb: { label: 'MariaDB', icon: SiMariadb },
  postgresql: { label: 'PostgreSQL', icon: SiPostgresql },
  tensorflow: { label: 'TensorFlow', icon: SiTensorflow },
  opencv: { label: 'OpenCV', icon: SiOpencv },
  mediapipe: { label: 'MediaPipe', icon: SiMediapipe },
  numpy: { label: 'NumPy', icon: SiNumpy },
  pandas: { label: 'Pandas', icon: SiPandas },
  git: { label: 'Git', icon: SiGit },
  github: { label: 'GitHub', icon: SiGithub },
  docker: { label: 'Docker', icon: SiDocker },
  androidstudio: { label: 'Android Studio', icon: SiAndroidstudio },
  figma: { label: 'Figma', icon: SiFigma },
  postman: { label: 'Postman', icon: SiPostman },
  linux: { label: 'Linux', icon: SiLinux },
  terminal: { label: 'Terminal', icon: FiTerminal },
  cpu: { label: 'AI / CPU', icon: FiCpu },
  layers: { label: 'Layers', icon: FiLayers },
  monitor: { label: 'Monitor', icon: FiMonitor },
  tool: { label: 'Tool', icon: FiTool },
};

export function SkillIcon({ name, className }: { name?: string | null; className?: string }) {
  const Icon = (name && SKILL_ICONS[name]?.icon) || FiCode;
  return <Icon className={className} aria-hidden="true" />;
}

const SOCIAL: Record<string, IconType> = {
  github: FaGithub,
  linkedin: FaLinkedin,
  email: FaEnvelope,
  instagram: FaInstagram,
  website: FaGlobe,
  other: FaLink,
};

export function SocialIcon({ platform, className }: { platform: string; className?: string }) {
  const Icon = SOCIAL[platform] || FaLink;
  return <Icon className={className} aria-hidden="true" />;
}
