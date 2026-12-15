import { client } from "./client";

export interface SyllabusUnit {
  _key?: string;
  unitNumber: string;
  unitTitle: string;
  syllabusDetails?: string;
}

export interface RecommendedBook {
  _key?: string;
  bookType?: string;
  bookTitle: string;
  author?: string;
  bookLink?: string;
}

export interface SubjectCard {
  _id: string;
  title: string;
  slug: string;
  shortDescription?: string;
  branchTag?: string;
  cardColor?: string;
  order?: number;
  topicCount: number;
  unitCount: number;
}

export interface TopicListItem {
  _id: string;
  title: string;
  slug: string;
  unitName: string;
  order?: number;
  difficulty?: string;
  readTime?: number;
  quickSummary?: string;
}

export interface SubjectDetail extends SubjectCard {
  notesUrl?: string;
  bookUrl?: string;
  pyqUrl?: string;
  seoTitle?: string;
  seoDescription?: string;
  syllabusUnits?: SyllabusUnit[];
  recommendedBooks?: RecommendedBook[];
  topics: TopicListItem[];
}

export interface TopicDetail extends TopicListItem {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content?: any[];
  youtubeUrl?: string;
  faqs?: { _key?: string; question: string; answer: string }[];
  seoTitle?: string;
  seoDescription?: string;
  subject: {
    _id: string;
    title: string;
    slug: string;
    branchTag?: string;
    notesUrl?: string;
    bookUrl?: string;
    pyqUrl?: string;
  };
}

export async function getAllSubjects(): Promise<SubjectCard[]> {
  const query = `*[_type == "subject" && defined(slug.current)] | order(order asc, _createdAt asc) {
    _id,
    title,
    "slug": slug.current,
    shortDescription,
    branchTag,
    cardColor,
    order,
    "topicCount": count(*[_type == "topic" && references(^._id)]),
    "unitCount": count(syllabusUnits)
  }`;
  return client.fetch(query, {}, { next: { revalidate: 30 } });
}

export async function getSubjectBySlug(slug: string): Promise<SubjectDetail | null> {
  const query = `*[_type == "subject" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    shortDescription,
    branchTag,
    cardColor,
    order,
    notesUrl,
    bookUrl,
    pyqUrl,
    seoTitle,
    seoDescription,
    syllabusUnits,
    recommendedBooks,
    "unitCount": count(syllabusUnits),
    "topics": *[_type == "topic" && references(^._id) && defined(slug.current)] | order(unitName asc, order asc) {
      _id,
      title,
      "slug": slug.current,
      unitName,
      order,
      difficulty,
      readTime,
      quickSummary
    },
    "topicCount": count(*[_type == "topic" && references(^._id)])
  }`;
  return client.fetch(query, { slug }, { next: { revalidate: 30 } });
}

export async function getTopicBySlug(
  subjectSlug: string,
  topicSlug: string
): Promise<TopicDetail | null> {
  const query = `*[_type == "topic" && slug.current == $topicSlug && subject->slug.current == $subjectSlug][0] {
    _id,
    title,
    "slug": slug.current,
    unitName,
    order,
    difficulty,
    readTime,
    quickSummary,
    content,
    youtubeUrl,
    faqs,
    seoTitle,
    seoDescription,
    subject->{
        _id,
        title,
        "slug": slug.current,
        branchTag,
        notesUrl,
        bookUrl,
        pyqUrl
    }
  }`;
  return client.fetch(query, { subjectSlug, topicSlug }, { next: { revalidate: 30 } });
}