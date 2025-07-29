export interface Major {
  id: number;
  name: string;
  description: string;
  code: string;
  active: boolean;
}

export interface MajorDTO {
  id?: number;
  name: string;
  code: string;
  description: string;
  active: boolean;
}

export interface MajorStatusUpdateDTO {
  isActive: boolean;
}

export interface MajorInfoDTO {
  id: number;
  name: string;
}
