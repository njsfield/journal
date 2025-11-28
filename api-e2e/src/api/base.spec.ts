import axios from 'axios';

describe('Base', () => {
  it('serves home', async () => {
    const res = await axios.get('/');
    expect(res.status).toBe(200);
  });
});
