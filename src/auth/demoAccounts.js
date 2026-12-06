// Cuentas del modo sin backend (VITE_USE_MOCKS=true). No existen en el backend real.
export const DEMO_PASSWORD = 'padel1234';

export const DEMO_ACCOUNTS = [
  {
    email: 'lucia@padelcloud.test',
    label: 'Jugadora',
    claims: { sub: '6751a0c2e4b0a1b2c3d4e600', rol: 'jugador', nombre: 'Lucía Marín' },
  },
  {
    email: 'carmen@padelcloud.test',
    label: 'Admin con club',
    claims: { sub: '6751a0c2e4b0a1b2c3d4e601', rol: 'admin_club', clubId: '6751a0c2e4b0a1b2c3d4e5f6', nombre: 'Carmen Vidal' },
  },
  {
    email: 'pablo@padelcloud.test',
    label: 'Admin sin club',
    claims: { sub: '6751a0c2e4b0a1b2c3d4e602', rol: 'admin_club', nombre: 'Pablo Rey' },
  },
];
