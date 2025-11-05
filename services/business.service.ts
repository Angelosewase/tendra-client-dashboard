import api from "../lib/api";

export interface Director {
  name: string;
  position?: string;
  idNumber?: string;
  nationality?: string;
}

export interface Shareholder {
  name: string;
  percentage?: string;
}

export interface BankingInfo {
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  branch?: string;
  swiftCode?: string;
}

export interface CompanyData {
  _id?: string;
  name?: string;
  businessName?: string;
  tradingName?: string;
  registrationNumber?: string;
  registrationDate?: string;
  businessType?: string;
  industry?: string;
  description?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
  email?: string;
  phoneNumber?: string;
  website?: string;
  ownershipType?: string;
  numberOfEmployees?: string;
  directors?: Director[];
  shareholders?: Shareholder[];
  taxIdentificationNumber?: string;
  businessLicenseNumber?: string;
  businessLicenseExpiry?: string;
  bankingInfo?: BankingInfo;
  annualTurnover?: string;
  yearsInOperation?: string;
  mainClients?: string;
  coreCompetencies?: string;
  verificationStatus?: string;
}

export interface UpdateCompanyDataDto extends Partial<CompanyData> {}

export class BusinessService {
  async getProfile(): Promise<CompanyData[]> {
    try {
      const response = await api.get<CompanyData[]>("/business/profile");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getBusiness(id: string): Promise<CompanyData> {
    try {
      const response = await api.get<CompanyData>(`/business/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async createBusiness(data: Partial<CompanyData>): Promise<CompanyData> {
    try {
      const response = await api.post<CompanyData>("/business", data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async updateBusiness(
    id: string,
    data: UpdateCompanyDataDto
  ): Promise<CompanyData> {
    try {
      const response = await api.patch<CompanyData>(`/business/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

