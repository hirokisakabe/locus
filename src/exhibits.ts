export type ExhibitId = "bkmk" | "pptx" | "museum" | "zatsudan" | "strata";

export type Exhibit = {
  id: ExhibitId;
  index: string;
  kind: string;
  title: string;
  caption: string;
  note: string;
  accent: string;
  url: string;
  image: string;
};

export const exhibits: Exhibit[] = [
  {
    id: "bkmk",
    index: "01",
    kind: "Web collection",
    title: "bkmk.tokyo",
    caption: "気になったページを、すぐ保存。",
    note: "集めたものは、まだ展示になる前の収蔵品。Locusへ持ち込む入口になるかもしれない。",
    accent: "#507786",
    url: "https://bkmk.tokyo/",
    image: "/previews/bkmk.svg",
  },
  {
    id: "pptx",
    index: "02",
    kind: "Tools",
    title: "Pom / Glimpse",
    caption: "PowerPointを、作ることと見ること。",
    note: "別々に育った二つの道具を、一枚の壁面で関係として見せる。",
    accent: "#93685c",
    url: "https://www.microsoft.com/microsoft-365/powerpoint",
    image: "/previews/pom.svg",
  },
  {
    id: "museum",
    index: "03",
    kind: "Field note",
    title: "展示室の余白",
    caption: "何も置かれていない場所も、展示の一部だった。",
    note: "作品そのものではなく、距離、光、順路を持ち帰る。最近の美術館巡りから。",
    accent: "#a99b74",
    url: "https://www.mot-art-museum.jp/",
    image: "/previews/museum.svg",
  },
  {
    id: "zatsudan",
    index: "04",
    kind: "Listening",
    title: "夜の雑談",
    caption: "話題が決まっていない声を、作業の隣に置く。",
    note: "ゲームでもニュースでもなく、雑談だけを聴きたい夜のための小さな入口。",
    accent: "#776e8f",
    url: "https://open.spotify.com/",
    image: "/previews/zatsudan.svg",
  },
  {
    id: "strata",
    index: "05",
    kind: "Object",
    title: "地層のかけら",
    caption: "時間は、平らに並ばず積み重なる。",
    note: "リンクでも画像でもないものを、部屋の中心に置いたらどう見えるだろう。",
    accent: "#6e7d70",
    url: "https://www.are.na/",
    image: "/previews/strata.svg",
  },
];

export const getExhibit = (id: ExhibitId) =>
  exhibits.find((exhibit) => exhibit.id === id) ?? exhibits[0];
