import { ApiResponse } from '@/types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.2.185:5050/api/'

class ApiService {
  private getHeaders() {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    }
  }

  async login(credentials: { USERNAME: string; PASS: string }): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}users/login`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(credentials),
    })
    return response.json()
  }

  async getApi(url: string): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'GET',
      headers: this.getHeaders(),
    })
    return response.json()
  }

  async postApi(url: string, body: unknown): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    })
    return response.json()
  }

  async putApi(url: string, body: unknown): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    })
    return response.json()
  }

  async deleteApi(url: string): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    })
    return response.json()
  }
}

export const apiService = new ApiService()
