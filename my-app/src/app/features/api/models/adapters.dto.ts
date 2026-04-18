export interface AdapterDto {
  id?: string;
  name: string;
  locked: boolean;
  description?: string;
  type?: string;
  createdAt?: string;
}

export interface CreateAdapterRequestDto {
  name: string;
  locked: false;
  description?: string;
  type?: string;
}

export interface CreateAdapterResponseDto {
  adapter: AdapterDto;
}
