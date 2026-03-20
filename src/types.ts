export interface Result {
  id: number;
  date: string;
  fr_result: string;
  sr_result: string;
  status: string;
}

export interface CommonNumber {
  id: number;
  date: string;
  house: string;
  ending: string;
  direct: string;
  dream: string;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  content: string;
  image_url: string;
  publish_date: string;
  seo_title: string;
  seo_description: string;
}

export interface Settings {
  siteTitle: string;
  themeColor: string;
  logoUrl: string;
  bannerUrl: string;
  footerText: string;
  frTime: string;
  srTime: string;
}
