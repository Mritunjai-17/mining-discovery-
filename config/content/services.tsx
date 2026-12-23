import React, { ReactNode } from "react";
import {
  Globe,
  Users,
  TrendingUp,
  MousePointer2,
  Layers,
  Star,
  Zap,
} from "lucide-react";

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
  color: "navy" | "gold";
  fullDescription: string;
  benefits: string[];
}

export const services: Service[] = [
  {
    id: "digital-branding",
    title: "Digital Branding",
    description: "Your brand's visibility is not enough; it should also be acknowledged. We create brand identities with layout, value, and recognition as their main characteristics, thus making the mining and industrial fields remember the company.",
    icon: <Globe size={24} />,
    color: "navy",
    fullDescription: "Digital branding goes beyond just a logo or website. We craft a comprehensive brand identity that resonates with your target audience in the mining and industrial sectors. Our approach includes market research, competitive analysis, brand positioning, and consistent messaging across all digital touchpoints.",
    benefits: [
      "Increased brand recognition and recall",
      "Enhanced market positioning",
      "Consistent messaging across platforms",
      "Improved customer trust and credibility",
      "Competitive differentiation"
    ]
  },
  {
    id: "social-media-marketing",
    title: "Social Media Marketing",
    description: "Create debates that are significant for both you and your customers. Our team takes care of your social media by inventing campaigns, applying strategies backed with data, and producing the kind of content that will resonate with your audience and strengthen your brand's voice.",
    icon: <Users size={24} />,
    color: "gold",
    fullDescription: "Social media is where your audience lives. We create engaging campaigns that spark meaningful conversations with your community. From content creation to community management and paid advertising, we handle every aspect of your social presence.",
    benefits: [
      "Increased brand awareness",
      "Higher engagement rates",
      "Community building and loyalty",
      "Real-time customer insights",
      "Cost-effective marketing reach"
    ]
  },
  {
    id: "google-ads",
    title: "Google Ads & Paid Campaigns",
    description: "Get to your customers where it is most effective. The Google Ads that we create and manage will lead to clicks, sales, and your company's growth that can be tracked and quantified.",
    icon: <TrendingUp size={24} />,
    color: "navy",
    fullDescription: "Drive qualified traffic and measurable results with expertly managed Google Ads campaigns. We optimize every dollar spent through continuous testing, refinement, and data-driven strategies.",
    benefits: [
      "Increased qualified leads",
      "Better ROI on advertising spend",
      "Targeted reach to your ideal customers",
      "Real-time performance tracking",
      "Continuous optimization and improvement"
    ]
  },
  {
    id: "linkedin-meta-ads",
    title: "LinkedIn & Meta Ads",
    description: "We create and maintain ad campaigns on LinkedIn and Meta for different purposes, from connecting with professionals to engaging with a large audience that will lead to brand visibility, leads, and awareness of the brand.",
    icon: <MousePointer2 size={24} />,
    color: "gold",
    fullDescription: "Leverage the power of professional and social networks to reach decision-makers and industry professionals. Our specialized campaigns are designed to generate B2B leads and build brand authority.",
    benefits: [
      "Access to C-suite decision makers",
      "Professional audience targeting",
      "Higher quality leads",
      "Brand authority building",
      "Multi-channel integration"
    ]
  },
  {
    id: "logo-design",
    title: "Logo & Visual Design",
    description: "The logo is the marketing element that brands use the most. Our team of designers will create visuals that define and portray your brand accurately and with much imagination and skill.",
    icon: <Layers size={24} />,
    color: "navy",
    fullDescription: "Your logo is the face of your brand. We create distinctive, memorable visual identities that capture the essence of your business and stand out in the competitive mining industry.",
    benefits: [
      "Memorable brand identity",
      "Professional appearance",
      "Market differentiation",
      "Versatile design for all platforms",
      "Long-lasting brand value"
    ]
  },
  {
    id: "public-relations",
    title: "Public Relations (PR)",
    description: "We make sure that your company is in the limelight not by spending money but by gaining it. Through media contacts, press releases, and thought leadership, we create credibility and influence the way your story is told.",
    icon: <Star size={24} />,
    color: "gold",
    fullDescription: "Build credibility and influence through strategic media relations and thought leadership. We connect you with journalists, industry publications, and key influencers to amplify your message.",
    benefits: [
      "Enhanced brand credibility",
      "Media coverage and publicity",
      "Industry recognition",
      "Thought leadership positioning",
      "Crisis management support"
    ]
  },
  {
    id: "webinars-events",
    title: "Webinars & Events",
    description: "Capture the attention of your audience through significant digital interactions. We organize and conduct proficient webinars and events that provide education, motivation, and development of your position in the industry.",
    icon: <Zap size={24} />,
    color: "navy",
    fullDescription: "Create memorable experiences that educate, engage, and inspire your audience. From webinar production to large-scale virtual events, we handle all technical and logistical aspects.",
    benefits: [
      "Direct audience engagement",
      "Lead generation opportunities",
      "Knowledge sharing platform",
      "Industry authority establishment",
      "Valuable audience insights"
    ]
  },
  {
    id: "website-development",
    title: "Website Development",
    description: "Your website is the cornerstone of your online presence. We create and produce quick, user-friendly, and good-looking websites that turn visitors into customers and business allies.",
    icon: <MousePointer2 size={24} />,
    color: "gold",
    fullDescription: "A high-performance website is essential in today's digital landscape. We build fast, responsive, and conversion-optimized websites that serve as powerful business tools.",
    benefits: [
      "Professional online presence",
      "Improved user experience",
      "Mobile optimization",
      "Better search engine rankings",
      "Increased conversions"
    ]
  },
  {
    id: "app-development",
    title: "App Development",
    description: "Be in the lead with intelligent, easy-to-use mobile and web applications. We design and launch apps that improve interaction, make operations easier, and bring actual value to the company from beginning to end.",
    icon: <Layers size={24} />,
    color: "navy",
    fullDescription: "Custom applications that solve real business problems. We develop intuitive, scalable solutions for web and mobile platforms that enhance user engagement and operational efficiency.",
    benefits: [
      "Competitive technological advantage",
      "Improved operational efficiency",
      "Enhanced customer experience",
      "Scalable and maintainable code",
      "Future-proof architecture"
    ]
  },
];

export const faqs = [
  {
    question: "How do you ensure targeted investor reach?",
    answer:
      "We utilize our proprietary database of over 50,000 verified mining professionals and high-net-worth investors, combined with precision digital targeting on LinkedIn and industry-specific platforms.",
  },
  {
    question: "What is the typical lead time for a media campaign?",
    answer:
      "Standard editorial features can be live within 7-10 days, while comprehensive digital marketing ecosystems or large-scale web projects typically range from 4-8 weeks.",
  },
  {
    question: "Can we track the performance of our campaigns?",
    answer:
      "Absolutely. We provide real-time dashboards for all digital campaigns, including detailed metrics on reach, engagement, and investor click-through rates.",
  },
];
