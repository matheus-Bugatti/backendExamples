const request = require('supertest');
const express = require('express');

const app = express();
const catalogRoutes = require('../routes/catalog');

app.use(express.json());
app.use('/api/catalog', catalogRoutes);

const { PrismaClient } = require('@prisma/client');


describe('Catalog Tests', () => {
    const prisma = new PrismaClient()
    let payload = {
        name: 'Oferta Teste',
        description: 'Exemplo de oferta',
        price: 99.90
    };

    let ofertaId;

    // Preparar o seu ambiente de teste
    // Executa uma única vez antes dos testes.
    beforeAll(async () => {
        await prisma.offering.deleteMany({})
    });

    afterAll(async () => {
        await prisma.offering.deleteMany({})
    })
    it('Cria um item no catalogo', async () => {
        const oferta = await request(app).post('/api/catalog').send(payload);
        ofertaId = oferta.body.id

        console.log(oferta.body);
        expect(oferta.statusCode).toBe(201);
        expect(oferta.body.price).toBe(payload.price);
    });

    it('Atualiza o item do catálogo', async () => {
        payload.price = 59.90;

        const response = await request(app).patch(`/api/catalog/${ofertaId}`).send(payload);
        expect(response.statusCode).toBe(200);
        expect(response.body.price).not.toBe(99.90);
        expect(response.body.price).toBe(payload.price);

    });

    it('Obtém o item do catálogo', async () => {
        const response = await request(app).get(`/api/catalog/${ofertaId}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.name).toBe(payload.name);
    });
});