import type { Locale } from "./locales";

type FaithStatement = {
  introduction: string;
  beliefs: ReadonlyArray<{ title: string; text: string; references: string }>;
};

export const faithStatements: Record<Locale, FaithStatement> = {
  "zh-Hans": {
    introduction: "恩典导航以圣经为信仰与生活的根基，认信历代基督教会所持守的核心信仰。",
    beliefs: [
      { title: "圣经", text: "我们相信圣经是神所默示的，是信仰与生活的准则。", references: "提摩太后书 3:16–17" },
      { title: "三一真神", text: "我们相信只有一位永恒存在的真神，以圣父、圣子、圣灵三个位格向人启示。三个位格同尊同荣。", references: "申命记 6:4；马太福音 28:19" },
      { title: "耶稣基督", text: "我们相信耶稣基督是神的独生子，完全是神，也完全是人。祂为我们的罪死在十字架上，第三天从死人中复活，升天，并将再来。", references: "约翰福音 1:1、14；哥林多前书 15:3–4；使徒行传 1:9–11" },
      { title: "恩典与救恩", text: "我们相信人人都犯了罪，需要神的拯救。救恩是神借着耶稣基督赐下的恩典，人因信领受。圣灵使信徒重生，住在信徒里面，引导我们活出新生命。", references: "罗马书 3:23–24；以弗所书 2:8–10；提多书 3:4–7" },
      { title: "教会与使命", text: "我们相信教会是基督的身体。信徒蒙召敬拜神、彼此相爱、服事邻舍，并向万民传扬福音。", references: "哥林多前书 12:27；约翰福音 13:34–35；马太福音 28:19–20" },
      { title: "复活与盼望", text: "我们盼望基督再来、死人复活和神公义的审判，并盼望在新天新地永远与主同在。", references: "约翰福音 5:28–29；启示录 21:1–4" },
    ],
  },
  "zh-Hant": {
    introduction: "恩典導航以聖經為信仰與生活的根基，認信歷代基督教會所持守的核心信仰。",
    beliefs: [
      { title: "聖經", text: "我們相信聖經是神所默示的，是信仰與生活的準則。", references: "提摩太後書 3:16–17" },
      { title: "三一真神", text: "我們相信只有一位永恆存在的真神，以聖父、聖子、聖靈三個位格向人啟示。三個位格同尊同榮。", references: "申命記 6:4；馬太福音 28:19" },
      { title: "耶穌基督", text: "我們相信耶穌基督是神的獨生子，完全是神，也完全是人。祂為我們的罪死在十字架上，第三天從死人中復活，升天，並將再來。", references: "約翰福音 1:1、14；哥林多前書 15:3–4；使徒行傳 1:9–11" },
      { title: "恩典與救恩", text: "我們相信人人都犯了罪，需要神的拯救。救恩是神藉著耶穌基督賜下的恩典，人因信領受。聖靈使信徒重生，住在信徒裡面，引導我們活出新生命。", references: "羅馬書 3:23–24；以弗所書 2:8–10；提多書 3:4–7" },
      { title: "教會與使命", text: "我們相信教會是基督的身體。信徒蒙召敬拜神、彼此相愛、服事鄰舍，並向萬民傳揚福音。", references: "哥林多前書 12:27；約翰福音 13:34–35；馬太福音 28:19–20" },
      { title: "復活與盼望", text: "我們盼望基督再來、死人復活和神公義的審判，並盼望在新天新地永遠與主同在。", references: "約翰福音 5:28–29；啟示錄 21:1–4" },
    ],
  },
  en: {
    introduction: "GraceMap looks to Scripture as the foundation of faith and life and affirms the core beliefs the Christian church has held through the centuries.",
    beliefs: [
      { title: "Scripture", text: "We believe that Scripture is inspired by God and is our standard for faith and life.", references: "2 Timothy 3:16–17" },
      { title: "The Triune God", text: "We believe in one eternal, true God, who reveals himself to us as Father, Son, and Holy Spirit, in three persons. The three persons are equal in honor and glory.", references: "Deuteronomy 6:4 · Matthew 28:19" },
      { title: "Jesus Christ", text: "We believe that Jesus Christ is the only Son of God, fully God and fully human. He died on the cross for our sins, rose from the dead on the third day, ascended into heaven, and will return.", references: "John 1:1, 14 · 1 Corinthians 15:3–4 · Acts 1:9–11" },
      { title: "Grace and Salvation", text: "We believe that all people have sinned and need God’s salvation. Salvation is God’s gift of grace through Jesus Christ, received by faith. The Holy Spirit gives believers new birth, dwells in them, and leads them into new life.", references: "Romans 3:23–24 · Ephesians 2:8–10 · Titus 3:4–7" },
      { title: "The Church and Its Mission", text: "We believe that the church is the body of Christ. Believers are called to worship God, love one another, serve their neighbors, and share the gospel with all nations.", references: "1 Corinthians 12:27 · John 13:34–35 · Matthew 28:19–20" },
      { title: "Resurrection and Hope", text: "We look forward to Christ’s return, the resurrection of the dead, and God’s righteous judgment. We hope to be with the Lord forever in the new heavens and the new earth.", references: "John 5:28–29 · Revelation 21:1–4" },
    ],
  },
};
