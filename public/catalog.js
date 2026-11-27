export const clinic = {
  name: 'Studio Cintia Mattos Podologia',
  phone: '5511950601317',
  address: 'Rua Marcos Antônio Carille, 54 · Santana de Parnaíba – SP',
  maps: 'https://www.google.com/maps/dir/?api=1&destination=-23.4131223,-46.8914412',
};

export const categories = { unhas: 'Nail Designer', podologia: 'Podologia' };

export const services = [
  { id: 'alongamento', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/7955bd33-2622-431e-998e-ecc57ff85c4a_261016122305.jpg', cat: 'unhas', name: 'Alongamento molde F1', price: 180, minutes: null, description: 'Manutenção até 25 dias: R$ 120. Após 30 dias: R$ 140. Reposição: R$ 10 por unha.' },
  { id: 'blindagem', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/62137463-9465-4819-ba57-2fd1d53ab993_260804224239.jpg', cat: 'unhas', name: 'Blindagem', price: 100, minutes: 120, description: 'Manutenção: R$ 60. Retirada: R$ 45.' },
  { id: 'blindagem-gel', cat: 'unhas', name: 'Blindagem com esmaltação em gel', price: 120, minutes: 120 },
  { id: 'gel', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/d40d7758-cf68-45bf-91cc-9462fa405081_260804223102.jpg', cat: 'unhas', name: 'Esmaltação em gel', price: 70, minutes: 120 },
  { id: 'gel-cutilagem', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/1accdeaf-dbd3-4451-ac7d-0c77f3b9f47e_260820181251.jpg', cat: 'unhas', name: 'Esmaltação em gel + cutilagem', price: 80, minutes: 120 },
  { id: 'manicure', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/969d6c17-45f4-4d87-874d-210588b4b622_260804222724.jpg', cat: 'unhas', name: 'Manicure', price: 35, minutes: 60 },
  { id: 'pedicure', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/de60defb-f1a3-47e9-a334-85dcf9d58eb2_260804222457.jpg', cat: 'unhas', name: 'Pedicure', price: 40, minutes: 60 },
  { id: 'pe-mao', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/1b3ee57f-5147-4064-9d43-ec50eb18cd40_260804225512.jpg', cat: 'unhas', name: 'Pé e mão', price: 70, minutes: 60 },
  { id: 'pe-mao-gel', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/c61c8d76-405f-4e06-b1ab-7c6910077519_261114125821.jpg', cat: 'unhas', name: 'Pé e mão com esmaltação em gel', price: 200, minutes: null },
  { id: 'spa', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/01616443-dea9-45c9-b114-f87f1ed9a4e8_260804224140.jpg', cat: 'unhas', name: 'SPA luxo pedicure premium', price: 130, minutes: 120, description: 'Pedicure a seco, esfoliação, hidratação com vapor, lixamento plantar e esmaltação em gel ou tradicional.' },
  { id: 'avaliacao', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/f99eeabc-64c6-4f80-aad7-a580f2a8dc36_260804224050.jpg', cat: 'podologia', name: 'Avaliação podológica', price: 50, minutes: 120 },
  { id: 'fototerapia', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/f69cc733-360f-42cd-ac39-0a6c8668243d_260804223025.jpg', cat: 'podologia', name: 'Fototerapia LED', price: 250, minutes: 120 },
  { id: 'onicoplastia', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/e4d2d2d7-8530-47fe-a145-57531878f615_260804222931.jpg', cat: 'podologia', name: 'Onicoplastia + profilaxia', price: 150, minutes: 120 },
  { id: 'ortese-fibra', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/977f555c-74b6-434a-99ce-7ec4418259a3_260804223039.jpg', cat: 'podologia', name: 'Órtese de fibra', price: 20, minutes: 60 },
  { id: 'ortese-fio', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/27545174-de0d-4677-9213-7501db0c42b0_260804223140.jpg', cat: 'podologia', name: 'Órtese de fio metálico', price: 60, minutes: 120 },
  { id: 'podopediatria', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/b97795a6-d74d-4dea-8e21-96928e81f647_260804222800.jpg', cat: 'podologia', name: 'Podopediatria', price: 60, minutes: 120 },
  { id: 'profilaxia', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/8639cf15-f549-4e34-b51b-cb520ee1a11d_260804223212.jpg', cat: 'podologia', name: 'Profilaxia', price: 100, minutes: 120 },
  { id: 'reflexologia', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/fd313836-3e5b-4828-8ef2-5762407afe74_260804224238.jpg', cat: 'podologia', name: 'Reflexologia', price: 90, minutes: 120 },
  { id: 'verruga', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/b85691d1-c34e-4d44-9152-dc25fffe0ed1_260804222530.jpg', cat: 'podologia', name: 'Tratamento de verruga plantar', price: 120, priceFrom: true, minutes: 120 },
  { id: 'encravada-1', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/cb2770c4-e776-4681-96b7-036261011014_260804223150.jpg', cat: 'podologia', name: 'Unha encravada grau 1', price: 120, minutes: 120 },
  { id: 'encravada-2', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/cf55745f-1402-45fc-8e26-0c38e1cd8e3e_260804223614.jpg', cat: 'podologia', name: 'Unha encravada grau 2', price: 150, minutes: 120 },
  { id: 'encravada-3', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/c43b545e-7751-48e2-86be-5fcdfcf19c6c_260804223709.jpg', cat: 'podologia', name: 'Unha encravada grau 3', price: 180, minutes: 120 },
  { id: 'encravada-4', photo: 'https://d2z5v7bcxwpta9.cloudfront.net/503199/PRODUTO/e9969852-ef79-43b1-bd2c-be820843d276_260804223939.jpg', cat: 'podologia', name: 'Unha encravada grau 4', price: 250, minutes: 120 },
];
