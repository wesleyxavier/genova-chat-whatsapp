export interface ChurchAddress {
  street: string;
  city: string;
  mapsUrl: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface ChurchSchedule {
  id: string;
  day: string;
  time: string;
  title: string;
}

export interface ChurchAnnouncement {
  id: string;
  title: string;
  body: string;
  date: string;
}

export interface SecretaryContact {
  name: string;
  phone: string;
  waUrl: string;
}

export interface ChurchSocialLinks {
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
}

export interface ChurchInfo {
  name: string;
  tagline: string;
  address: ChurchAddress;
  schedules: ChurchSchedule[];
  announcements: ChurchAnnouncement[];
  whatsappBotUrl: string;
  secretary: SecretaryContact;
  socialLinks?: ChurchSocialLinks;
}
