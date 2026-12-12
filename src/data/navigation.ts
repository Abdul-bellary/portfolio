import type {
  ContactEnquiry,
  MenuStoryAction,
  NavLinkItem,
  SocialLinkItem,
} from '@/types/common/navigation';

export const MENU_NAV_LINKS: readonly NavLinkItem[] = [
  { label: 'Work', href: '#projects' },
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export const MENU_STORY_ACTION: MenuStoryAction = {
  label: 'THE DESIGN STORY',
  href: '#about',
};

export const MENU_CONTACT_ENQUIRY: ContactEnquiry = {
  heading: 'GET IN TOUCH',
  email: 'abdul.razaq.0604@gmail.com',
  phone: '8792601180',
};

export const MENU_SOCIAL_LINKS: readonly SocialLinkItem[] = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/sayed-abdulrazaq-bellary-6776a7261/',
  },
  {
    label: 'GitHub',
    href: 'https://github.com/Abdul-bellary',
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/abdul.bellary/',
  },
];
