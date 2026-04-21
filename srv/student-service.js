const cds = require('@sap/cds');

module.exports = cds.service.impl(function () {

    const { Students, Addresses } = this.entities;

    // ✅ 1. Handle Addresses READ (direct calls)
    this.after('READ', Addresses, rows => {
        const arr = Array.isArray(rows) ? rows : [rows];
        for (const a of arr) computeFullAddress(a);
    });

    // ✅ 2. Handle Students READ for expanded addresses
    this.after('READ', Students, rows => {
        const arr = Array.isArray(rows) ? rows : [rows];
        for (const student of arr) {
            if (student.addresses) {
                for (const a of student.addresses) {
                    computeFullAddress(a);
                }
            }
        }
    });

    // ✅ 3. Before CREATE
    this.before('CREATE', Addresses, req => computeFullAddress(req.data));

    // ✅ 4. Before UPDATE
    this.before('UPDATE', Addresses, req => computeFullAddress(req.data));
});


function computeFullAddress(a) {
    if (!a) return;
    const { city, state, pin } = a;

    if (city || state || pin) {
        a.full_address =
            [city, state].filter(Boolean).join(', ') +
            (pin ? ` - ${pin}` : '');
    }
}
