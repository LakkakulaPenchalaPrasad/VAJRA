import axios from 'axios';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/+$/, '');

export const api = {
  // Domain Verification
  async createChallenge(domainOrUrl) {
    const res = await axios.post(`${API_BASE}/verify/challenge`, { domain_or_url: domainOrUrl });
    return res.data;
  },

  async checkVerification(domain, method = 'any') {
    const res = await axios.post(`${API_BASE}/verify/check`, { domain, method });
    return res.data;
  },

  async getDomainStatus(domain) {
    const res = await axios.get(`${API_BASE}/verify/status/${encodeURIComponent(domain)}`);
    return res.data;
  },

  // Scanning Engine
  async runScan(targetUrl, skipVerificationForLocal = false) {
    const res = await axios.post(`${API_BASE}/scan`, {
      target_url: targetUrl,
      skip_verification_for_local: skipVerificationForLocal
    });
    return res.data;
  },

  async getScan(scanId) {
    const res = await axios.get(`${API_BASE}/scan/${scanId}`);
    return res.data;
  },

  // Fix Verification ("Verify Fix")
  async verifyFix(findingId) {
    const res = await axios.post(`${API_BASE}/scan/verify-fix`, { finding_id: findingId });
    return res.data;
  },

  // History & Privacy Data Control
  async getHistory() {
    const res = await axios.get(`${API_BASE}/history`);
    return res.data;
  },

  async deleteScan(scanId) {
    const res = await axios.delete(`${API_BASE}/history/${scanId}`);
    return res.data;
  },

  async purgeAllHistory() {
    const res = await axios.delete(`${API_BASE}/history`);
    return res.data;
  }
};
