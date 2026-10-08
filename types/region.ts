export interface Region {
  id?: string
  name: string
  code: string
  description?: string
  pincodes: string[]
  admins: string[]
  is_active: boolean
  h3_indices: string[]
  resolution: number
}

export interface AdminUser {
  id?: string;
  name: string;
  email: string;
  phone: string;
}