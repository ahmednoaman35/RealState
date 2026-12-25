import api from '@/lib/api';
import { unwrapApiData } from '@/lib/unwrapApi';
import {
  ApiResponse,
  PagedResponse,
  Property,
  CreatePropertyRequest,
  PropertyFilterParams,
  PropertyStatus,
  UpdatePropertyRequest,
} from '@/types';

function buildUpdatePropertyJson(
  data: CreatePropertyRequest,
  status: PropertyStatus
): UpdatePropertyRequest {
  return {
    title: data.title,
    description: data.description,
    price: data.price,
    location: data.location,
    city: data.city,
    state: data.state,
    zipCode: data.zipCode,
    address: data.address,
    propertyType: data.propertyType,
    yearBuilt: data.yearBuilt,
    status,
    bedrooms: data.bedrooms,
    bathrooms: data.bathrooms,
    squareFeet: data.squareFeet,
    hasParking: data.hasParking,
    hasGarden: data.hasGarden,
    hasPool: data.hasPool,
  };
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

function extensionFromDataUrl(dataUrl: string): string {
  const mimeMatch = /^data:([^;,]+)/i.exec(dataUrl);
  const mime = mimeMatch?.[1]?.toLowerCase() ?? 'image/png';
  if (mime.includes('jpeg')) return 'jpg';
  if (mime.includes('png')) return 'png';
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('gif')) return 'gif';
  return 'jpg';
}

/** Form field names match Swagger / typical ASP.NET [FromForm] binding (PascalCase). */
function appendCreatePropertyFields(fd: FormData, data: CreatePropertyRequest): void {
  fd.append('Title', data.title);
  fd.append('Description', data.description);
  fd.append('Price', String(data.price));
  fd.append('Location', data.location);
  fd.append('City', data.city);
  fd.append('State', data.state);
  fd.append('ZipCode', data.zipCode);
  fd.append('Address', data.address);
  fd.append('PropertyType', String(data.propertyType));
  fd.append('Bedrooms', String(data.bedrooms));
  fd.append('Bathrooms', String(data.bathrooms));
  fd.append('SquareFeet', String(data.squareFeet));
  fd.append('YearBuilt', String(data.yearBuilt));
  fd.append('HasParking', String(data.hasParking));
  fd.append('HasGarden', String(data.hasGarden));
  fd.append('HasPool', String(data.hasPool));
}

/** New images are data URLs and are sent as files; anything else is the path of a stored image. */
async function appendImages(fd: FormData, imageUrls: string[]): Promise<void> {
  let fileIndex = 0;
  for (const url of imageUrls) {
    if (url.startsWith('data:')) {
      const blob = await dataUrlToBlob(url);
      fd.append('Images', blob, `image-${fileIndex}.${extensionFromDataUrl(url)}`);
      fileIndex += 1;
    } else {
      fd.append('KeepImages', url);
    }
  }
}

function parsePropertyPayload(body: ApiResponse<Property> | Property): Property {
  if (body && typeof body === 'object' && 'id' in body && typeof (body as Property).id === 'string') {
    return body as Property;
  }
  const wrapped = body as ApiResponse<Property>;
  if (wrapped?.data && typeof wrapped.data === 'object' && 'id' in wrapped.data) {
    return wrapped.data;
  }
  throw new Error('Unexpected property response shape');
}

function parseMinePropertiesBody(body: unknown): Property[] {
  if (Array.isArray(body)) {
    return body as Property[];
  }
  const step = unwrapApiData<unknown>(body);
  if (Array.isArray(step)) {
    return step as Property[];
  }
  if (
    step &&
    typeof step === 'object' &&
    'data' in step &&
    Array.isArray((step as PagedResponse<Property>).data)
  ) {
    return (step as PagedResponse<Property>).data;
  }
  return [];
}

export const propertyService = {
  getAll: async (params?: PropertyFilterParams): Promise<PagedResponse<Property>> => {
    const response = await api.get<ApiResponse<PagedResponse<Property>> | PagedResponse<Property>>(
      '/Properties',
      { params }
    );
    return unwrapApiData<PagedResponse<Property>>(response.data);
  },

  getById: async (id: string): Promise<Property> => {
    const response = await api.get<ApiResponse<Property> | Property>(`/Properties/${id}`);
    return unwrapApiData<Property>(response.data);
  },

  create: async (data: CreatePropertyRequest): Promise<Property> => {
    const fd = new FormData();
    appendCreatePropertyFields(fd, data);
    await appendImages(fd, data.imageUrls ?? []);
    const response = await api.post<ApiResponse<Property> | Property>('/Properties', fd);
    return parsePropertyPayload(response.data);
  },

  /** PUT بصيغة JSON (camelCase) كما في Swagger؛ الـ `id` في المسار فقط وليس في الجسم. */
  update: async (id: string, data: CreatePropertyRequest, status: PropertyStatus): Promise<void> => {
    await api.put(`/Properties/${id}`, buildUpdatePropertyJson(data, status));
  },

  /** PUT /Properties/{id}/images — الصور غير الموجودة في القائمة تُحذف. */
  updateImages: async (id: string, imageUrls: string[]): Promise<void> => {
    const fd = new FormData();
    await appendImages(fd, imageUrls);
    await api.put(`/Properties/${id}/images`, fd);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/Properties/${id}`);
  },

  /** POST /api/Properties/{id}/sell — تسجيل العقار كمباع (جسم الطلب فارغ عادةً) */
  sell: async (id: string): Promise<void> => {
    await api.post(`/Properties/${id}/sell`);
  },

  /** GET بدون باراميترات (كما في Swagger). يدعم جسم الاستجابة: مصفوفة عقارات، أو ApiResponse، أو PagedResponse. */
  getMine: async (): Promise<Property[]> => {
    const path = import.meta.env.VITE_PROPERTY_MINE_PATH?.trim() || '/Properties/mine';
    const response = await api.get(path.startsWith('/') ? path : `/${path}`);
    return parseMinePropertiesBody(response.data);
  },
};
