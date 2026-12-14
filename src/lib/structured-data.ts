import type { WebPage } from "schema-dts"

import type { SectionSchema } from "@/schemas/section"

// The @ids of the nodes base.astro describes on every page, for
// page-specific structured data that refers to them, such as an article's
// publisher.
const site = import.meta.env.SITE
export const organizationId = new URL("#organization", site).href
export const websiteId = new URL("#website", site).href
export const getWebPageId = (canonical: string) => `${canonical}#webpage`

// JSON-LD for a script element: an escaped < cannot close the element.
export const toJsonLd = (data: object) =>
  JSON.stringify(data).replaceAll("<", "\\u003c")

// The WebPage type a page's sections make it: a ContactPage with a contact
// form, otherwise an FAQPage with the questions of its FAQ sections.
export const getSectionsWebPage = (
  sections: SectionSchema[]
): WebPage | undefined => {
  if (sections.some(({ type }) => type === "contact"))
    return { "@type": "ContactPage" }
  const questions = sections.flatMap((section) =>
    section.type === "faqs" ? section.faqs : []
  )
  if (!questions.length) return undefined
  return {
    "@type": "FAQPage",
    mainEntity: questions.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  }
}
