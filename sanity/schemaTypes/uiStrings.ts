import { defineField, defineType } from "sanity";

// Singleton: labels used across the site that the client can edit
export const uiStrings = defineType({
  name: "uiStrings",
  title: "Site text (menus & labels)",
  type: "document",
  fields: [
    defineField({ name: "navHome", title: "Menu: Home", type: "localizedString" }),
    defineField({ name: "navProjects", title: "Menu: Projects", type: "localizedString" }),
    defineField({ name: "navContact", title: "Menu: Contact Us", type: "localizedString" }),
    defineField({ name: "navGallery", title: "Menu: Gallery", type: "localizedString" }),
    defineField({ name: "navNews", title: "Menu: News", type: "localizedString" }),
  ],
  preview: { prepare: () => ({ title: "Site text (menus & labels)" }) },
});
