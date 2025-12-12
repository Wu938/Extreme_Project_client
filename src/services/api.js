import axios from 'axios';

const API_URL = 'http://localhost:5000/api/contacts';

export const api = {
  // Get all contacts
  getContacts: () => axios.get(API_URL),
  
  // Get favorite contacts
  getFavorites: () => axios.get(`${API_URL}/favorites`),
  
  // Create a new contact
  createContact: (contact) => axios.post(API_URL, contact),
  
  // Update a contact
  updateContact: (id, contact) => axios.put(`${API_URL}/${id}`, contact),
  
  // Toggle favorite status
  toggleFavorite: (id) => axios.patch(`${API_URL}/${id}/favorite`),
  
  // Delete a contact
  deleteContact: (id) => axios.delete(`${API_URL}/${id}`),
  
  // Export contacts to Excel
  exportContacts: () => axios.get(`${API_URL}/export`, { responseType: 'blob' }),
  
  // Import contacts from Excel
  importContacts: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axios.post(`${API_URL}/import`, formData);
  }
};
