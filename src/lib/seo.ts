import { site } from "./site"

export type Breadcrumb = { name: string; item: string }
export type Faq = { question: string; answer: string }
export type SoftwareApp = {
  name: string
  description: string
  applicationCategory: string
  operatingSystem: string
  url: string
  image?: string
}

export type SeoProps = {
  title?: string
  description?: string
  keywords?: string
  pathname?: string
  /** Site-relative path to a 1200x630 share image. Defaults to site.image. */
  image?: string
  article?: boolean
  datePublished?: Date
  dateModified?: Date
  breadcrumbs?: Breadcrumb[]
  softwareApp?: SoftwareApp
  faqs?: Faq[]
  /** Marks the page as a CollectionPage listing these items (topic hubs). */
  collection?: { name: string; items: { name: string; url: string }[] }
}

export type ResolvedSeo = {
  title: string
  description: string
  keywords: string
  image: string
  url: string
  article: boolean
  jsonLd: Record<string, unknown>[]
}

/**
 * Turns free text (usually a post excerpt) into a meta description of at most
 * `max` characters: Markdown stripped, whitespace collapsed, cut at a sentence
 * end when one falls late enough, otherwise at a word boundary.
 */
export const toMetaDescription = (text: string, max = 155): string => {
  const clean = text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^Introduction\s+(?=[A-Z])/, "")
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max)
  const sentenceEnd = Math.max(
    cut.lastIndexOf(". "),
    cut.lastIndexOf("? "),
    cut.lastIndexOf("! ")
  )
  if (sentenceEnd >= 90) return cut.slice(0, sentenceEnd + 1)
  const wordEnd = cut.lastIndexOf(" ")
  return `${cut.slice(0, wordEnd > 0 ? wordEnd : max - 1).replace(/[,;:\s]+$/, "")}…`
}

const person = {
  "@type": "Person",
  name: site.author,
  url: site.url,
  jobTitle: site.jobTitle,
  image: `${site.url}/avatar.jpg`,
  sameAs: [
    `https://twitter.com/${site.twitterUsername.replace("@", "")}`,
    "https://github.com/maxlibin",
    "https://linkedin.com/in/maxlibin",
  ],
  alumniOf: { "@type": "Organization", name: "Ahrefs", url: "https://ahrefs.com" },
}

export const resolveSeo = (props: SeoProps): ResolvedSeo => {
  const title = props.title ?? site.title
  const description = props.description ?? site.description
  const image = `${site.url}${props.image ?? site.image}`
  const url = `${site.url}${props.pathname ?? ""}`

  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "http://schema.org",
      "@type": "WebSite",
      url: site.url,
      name: site.title,
      alternateName: site.title,
    },
    { "@context": "http://schema.org", ...person },
  ]

  if (props.article) {
    jsonLd.push({
      "@context": "http://schema.org",
      "@type": "BlogPosting",
      url,
      name: title,
      alternateName: site.title,
      headline: title,
      image: { "@type": "ImageObject", url: image },
      description,
      author: person,
      publisher: person,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      datePublished: props.datePublished?.toISOString(),
      dateModified: (props.dateModified ?? props.datePublished)?.toISOString(),
    })
  }

  if (props.softwareApp) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: props.softwareApp.name,
      description: props.softwareApp.description,
      applicationCategory: props.softwareApp.applicationCategory,
      operatingSystem: props.softwareApp.operatingSystem,
      url: props.softwareApp.url,
      image: props.softwareApp.image ?? image,
      author: { "@type": "Person", name: site.author },
    })
  }

  if (props.faqs && props.faqs.length > 0) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: props.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    })
  }

  if (props.collection) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      url,
      name: props.collection.name,
      description,
      author: person,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: props.collection.items.length,
        itemListElement: props.collection.items.map((entry, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: entry.name,
          url: entry.url.startsWith("http")
            ? entry.url
            : `${site.url}${entry.url}`,
        })),
      },
    })
  }

  if (props.breadcrumbs) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: props.breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: crumb.item.startsWith("http")
          ? crumb.item
          : `${site.url}${crumb.item}`,
      })),
    })
  }

  return {
    title,
    description,
    keywords: props.keywords ?? site.keywords,
    image,
    url,
    article: props.article ?? false,
    jsonLd,
  }
}
