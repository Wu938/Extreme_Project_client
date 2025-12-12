import { useState, useEffect } from 'react';
import './App.css';
import { api } from './services/api';

function App() {
  const [contacts, setContacts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [currentContact, setCurrentContact] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    remark: '',
    contactMethods: [{ type: 'phone', value: '', label: '' }]
  });

  // Fetch contacts on component mount
  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await api.getContacts();
      setContacts(response.data);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleContactMethodChange = (index, field, value) => {
    const updatedMethods = [...formData.contactMethods];
    updatedMethods[index][field] = value;
    setFormData(prev => ({
      ...prev,
      contactMethods: updatedMethods
    }));
  };

  const addContactMethod = () => {
    setFormData(prev => ({
      ...prev,
      contactMethods: [...prev.contactMethods, { type: 'phone', value: '', label: '' }]
    }));
  };

  const removeContactMethod = (index) => {
    if (formData.contactMethods.length > 1) {
      const updatedMethods = formData.contactMethods.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        contactMethods: updatedMethods
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentContact) {
        // Update existing contact
        await api.updateContact(currentContact._id, formData);
      } else {
        // Create new contact
        await api.createContact(formData);
      }
      fetchContacts();
      resetForm();
    } catch (error) {
      console.error('Error saving contact:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      remark: '',
      contactMethods: [{ type: 'phone', value: '', label: '' }]
    });
    setCurrentContact(null);
    setShowAddForm(false);
  };

  const handleEdit = (contact) => {
    setCurrentContact(contact);
    setFormData({
      name: contact.name,
      remark: contact.remark || '',
      contactMethods: [...contact.contactMethods]
    });
    setShowAddForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteContact(id);
      fetchContacts();
    } catch (error) {
      console.error('Error deleting contact:', error);
    }
  };

  const toggleFavorite = async (id) => {
    try {
      await api.toggleFavorite(id);
      fetchContacts();
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  // Export contacts to Excel
  const exportContacts = async () => {
    try {
      const response = await api.exportContacts();
      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'contacts.xlsx');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error exporting contacts:', error);
    }
  };

  // Import contacts from Excel
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        await api.importContacts(file);
        fetchContacts();
        // Clear the file input
        e.target.value = '';
      } catch (error) {
        console.error('Error importing contacts:', error);
      }
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>通讯录</h1>
        <div className="header-actions">
          <button 
            className="add-btn"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? '取消' : '添加联系人'}
          </button>
          <div className="import-export-actions">
            <input
              type="file"
              id="file-input"
              accept=".xlsx"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            <button 
              className="import-btn"
              onClick={() => document.getElementById('file-input').click()}
            >
              导入excel
            </button>
            <button 
              className="export-btn"
              onClick={exportContacts}
            >
              导出excel
            </button>
          </div>
        </div>
      </header>

      {/* Add/Edit Form */}
      {showAddForm && (
        <form className="contact-form" onSubmit={handleSubmit}>
          <h2>{currentContact ? '编辑联系人' : '添加新联系人'}</h2>
          <div className="form-group">
            <label>姓名:</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label>备注（可选）:</label>
            <input
              type="text"
              name="remark"
              value={formData.remark}
              onChange={handleInputChange}
            />
          </div>

          <h3>联系方式</h3>
          {formData.contactMethods.map((method, index) => (
            <div key={index} className="contact-method-group">
              <div className="method-type">
                <label>类型:</label>
                <select
                  value={method.type}
                  onChange={(e) => handleContactMethodChange(index, 'type', e.target.value)}
                >
                  <option value="phone">电话</option>
                  <option value="email">邮箱</option>
                  <option value="social">社交账号</option>
                  <option value="address">地址</option>
                </select>
              </div>
              <div className="method-value">
                <label>值:</label>
                <input
                  type="text"
                  value={method.value}
                  onChange={(e) => handleContactMethodChange(index, 'value', e.target.value)}
                  required
                />
              </div>
              <div className="method-label">
                <label>备注（可选）:</label>
                <input
                  type="text"
                  value={method.label}
                  onChange={(e) => handleContactMethodChange(index, 'label', e.target.value)}
                />
              </div>
              <button
                type="button"
                className="remove-method-btn"
                onClick={() => removeContactMethod(index)}
              >
                移除
              </button>
            </div>
          ))}

          <button type="button" className="add-method-btn" onClick={addContactMethod}>
            添加联系方式
          </button>

          <div className="form-actions">
            <button type="submit" className="submit-btn">
              {currentContact ? '更新' : '保存'}
            </button>
            <button type="button" className="cancel-btn" onClick={resetForm}>
              取消
            </button>
          </div>
        </form>
      )}

      {/* Contacts List */}
      <div className="contacts-list">
        {contacts.length === 0 ? (
          <p className="no-contacts">没有找到联系人。添加您的第一个联系人！</p>
        ) : (
          <ul>
            {contacts.map(contact => (
              <li key={contact._id} className="contact-item">
                <div className="contact-header">
                  <h3>{contact.name}</h3>
                  <div className="contact-actions">
                    <button
                      className={`favorite-btn ${contact.isFavorite ? 'favorited' : ''}`}
                      onClick={() => toggleFavorite(contact._id)}
                      title={contact.isFavorite ? '取消收藏' : '添加收藏'}
                    >
                      ★
                    </button>
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(contact)}
                    >
                      编辑
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(contact._id)}
                    >
                      删除
                    </button>
                  </div>
                </div>
                <div className="contact-details">
                  {contact.remark && (
                    <p className="contact-remark">
                      <strong>备注:</strong> {contact.remark}
                    </p>
                  )}
                  {contact.contactMethods.map((method, index) => {
                    const typeMap = {
                      phone: '电话',
                      email: '邮箱',
                      social: '社交账号',
                      address: '地址'
                    };
                    return (
                      <p key={index} className="contact-method">
                        <strong>{typeMap[method.type]} {method.label}:</strong> {method.value}
                      </p>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
