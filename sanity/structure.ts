import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("BodhSetu Enterprise CMS")
    .items([
      S.documentTypeListItem("subject").title("All Subjects (Explore Cards)"),
      S.listItem()
        .title("Topics by Subject")
        .child(
          S.documentTypeList("subject")
            .title("Select a Subject")
            .child((subjectId) =>
              S.documentList()
                .title("Subject Topics")
                .filter('_type == "topic" && subject._ref == $subjectId')
                .params({ subjectId })
            )
        ),
      S.documentTypeListItem("topic").title("All Topics (Master List)"),
      S.listItem()
        .title("Exam Important Topics")
        .child(
          S.documentList()
            .title("Exam Important Topics")
            .filter('_type == "topic" && difficulty == "Exam Important"')
        ),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (item) => item.getId() && !["subject", "topic"].includes(item.getId()!)
      ),
    ]);