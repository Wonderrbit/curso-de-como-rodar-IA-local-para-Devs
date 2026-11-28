import axios from "axios";

export const ASAAS_BASE_URL =
  process.env.ASAAS_ENV === "production"
    ? "https://api.asaas.com"
    : "https://sandbox.asaas.com";

export interface AsaasCustomer {
  id: string;
  name: string;
  email: string;
  cpfCnpj?: string;
  dateCreated: string;
}

export interface AsaasPayment {
  id: string;
  customer: string;
  billingType: string;
  value: number;
  dueDate: string;
  status: string;
  invoiceUrl?: string;
  pixQrCode?: string;
  pixQrCodeLink?: string;
}

export interface CreateCustomerInput {
  name: string;
  email: string;
  cpfCnpj?: string;
}

export interface CreatePaymentInput {
  customer: string;
  billingType: "PIX" | "BOLETO" | "CREDIT_CARD";
  value: number;
  dueDate: string;
  description: string;
}

export class AsaasClient {
  private readonly apiKey: string;
  private readonly baseURL: string;

  constructor(apiKey: string, env: "sandbox" | "production" = "sandbox") {
    this.apiKey = apiKey;
    this.baseURL = env === "production" ? "https://api.asaas.com" : "https://sandbox.asaas.com";
  }

  private headers() {
    return {
      "access_token": this.apiKey,
      "Content-Type": "application/json",
    };
  }

  async createCustomer(input: CreateCustomerInput): Promise<AsaasCustomer> {
    const res = await axios.post(`${this.baseURL}/v3/customers`, input, {
      headers: this.headers(),
    });
    return res.data;
  }

  async createPayment(input: CreatePaymentInput): Promise<AsaasPayment> {
    const res = await axios.post(`${this.baseURL}/v3/payments`, input, {
      headers: this.headers(),
    });
    return res.data;
  }

  async getPayment(paymentId: string): Promise<AsaasPayment> {
    const res = await axios.get(`${this.baseURL}/v3/payments/${paymentId}`, {
      headers: this.headers(),
    });
    return res.data;
  }
}
