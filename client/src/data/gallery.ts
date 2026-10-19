// Photos shown on the Gallery page. To add a photo, put the file in `client/public/gallery/`
// (or use any image URL) and add one entry below. width/height are the image's pixel size and
// keep the layout steady while photos load.

export type GalleryCategory = 'Events' | 'Ventures' | 'Field work' | 'Programmes';

export interface GalleryPhoto {
  src: string;
  title: string;
  caption?: string;
  category: GalleryCategory;
  width: number;
  height: number;
}

export const GALLERY_CATEGORIES: GalleryCategory[] = ['Events', 'Ventures', 'Field work', 'Programmes'];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  { src: '/events/event-agm-2025.png', title: 'Annual General Meeting 2025', caption: 'TISS Incube Foundation, 26 September 2025', category: 'Events', width: 1920, height: 1080 },
  { src: '/events/event-conference-2023.jpg', title: 'TISS Incube Foundation Conference 2023', caption: 'Conference flyer', category: 'Events', width: 726, height: 1024 },
  { src: '/events/event-digital-conference.jpg', title: 'Digital Conference on Social Enterprise', caption: 'Values and Processes', category: 'Events', width: 1280, height: 720 },
  { src: '/partnerships/azisly-mou-signing.png', title: 'TIF and Azisly.ai sign an MoU', caption: 'Gurugram, Haryana', category: 'Events', width: 470, height: 310 },
  { src: '/about-field.jpeg', title: 'Field work in rural areas', caption: 'Grassroots dialogue with social workers', category: 'Field work', width: 1024, height: 768 },
  { src: '/ventures/bastar.jpg', title: 'Unexplored Bastar', caption: 'Community-based tourism, Chhattisgarh', category: 'Field work', width: 1024, height: 768 },
  { src: '/ventures/sahayatha.jpg', title: 'Sahayatha Healthcare', caption: 'Shark Tank India', category: 'Ventures', width: 851, height: 568 },
  { src: '/ventures/evencargo.jpg', title: 'Even Cargo', caption: 'Women-led logistics, Delhi', category: 'Ventures', width: 720, height: 480 },
  { src: '/ventures/forschmedx.jpg', title: 'ForschMedX', caption: 'TrachEase, critical-care MedTech', category: 'Ventures', width: 701, height: 701 },
  { src: '/ventures/zahida.jpg', title: "Zahida's Boutique", caption: 'Anantnag, Jammu & Kashmir', category: 'Ventures', width: 619, height: 413 },
  { src: '/testimonials/sruthi-babu-poster.jpg', title: 'Sruthi Babu, Sahayatha Healthcare', caption: 'Founder story', category: 'Ventures', width: 1280, height: 720 },
  { src: '/courses/ai-entrepreneurship/cover.webp', title: 'TISS Incube Foundation', caption: 'AI-Driven Entrepreneurship & Innovation programme', category: 'Programmes', width: 800, height: 1085 },
  { src: '/courses/ai-entrepreneurship/mentor-majumdar.webp', title: 'Prof. Satyajit Majumdar', caption: 'Programme mentor', category: 'Programmes', width: 360, height: 360 },
  { src: '/courses/ai-entrepreneurship/mentor-dixit.webp', title: 'Mr. Sujay Dixit', caption: 'Programme mentor', category: 'Programmes', width: 360, height: 360 },
  { src: '/courses/ai-entrepreneurship/mentor-prasun.webp', title: 'Mr. Prasun Choudhary', caption: 'Programme mentor', category: 'Programmes', width: 360, height: 360 },
  { src: '/courses/ai-entrepreneurship/guest-niraj.webp', title: 'Mr. Niraj Kumar Mishra', caption: 'Guest mentor, eleRide', category: 'Programmes', width: 360, height: 360 },
  { src: '/courses/ai-entrepreneurship/guest-mohit.webp', title: 'Mr. Mohit Sharma', caption: 'Guest mentor, Origen Realty', category: 'Programmes', width: 360, height: 360 },
  { src: '/courses/ai-entrepreneurship/guest-bhuvnesh.webp', title: 'Mr. Bhuvnesh Kumar', caption: 'Guest mentor, StayVista', category: 'Programmes', width: 360, height: 360 },
];
