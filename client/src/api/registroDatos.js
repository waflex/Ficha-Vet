import axios from './axios';
export const registroConsulta = (data) =>
  axios.post(`/Consultas/crearConsulta`, data);
