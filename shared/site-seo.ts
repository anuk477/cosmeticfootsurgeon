import { referenceSiteSettings as settings } from "./reference-site";

export const pageSeo = {
  site: { title: settings.seo_site_title, description: settings.seo_site_description },
  about: { title: settings.seo_about_title, description: settings.seo_about_description, intro: settings.about_intro },
  contact: { title: settings.seo_contact_title, description: settings.seo_contact_description, intro: settings.contact_intro },
  videos: { title: settings.seo_videos_title, description: settings.seo_videos_description, intro: settings.videos_intro },
};

export const clinicFooterText = settings.footer_text;
