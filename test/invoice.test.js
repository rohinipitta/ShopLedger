'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(name, price, qty, hsn, gstRate) {
  return { name, price, qty, hsn, gstRate };
}

const cases = [
  {
    name: 'CURRENT BEHAVIOUR: #1001 mixed 5% and 12% lines without a coupon',
    order: {
      id: 1001,
      coupon: '',
      items: [
        line('Rice', 640, 1, '1006', 5),
        line('Ghee', 450, 1, '0405', 12)
      ]
    },
    invoiceFigures: {
      subtotal: 1090,
      discount: 0,
      tax: 86,
      cgst: 43,
      sgst: 43,
      total: 1176,
      rowGst: [5, 12],
      rowTax: [32, 54]
    },
    checkout: { subtotal: 1090, discount: 0, tax: 86, cgst: 43, sgst: 43, total: 1176 }
  },
  {
    name: 'Invoice matches checkout: #1002 SAVE10 on ₹1,020 at 5% GST',
    order: {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        line('Rice', 640, 1, '1006', 5),
        line('Sunflower oil', 190, 2, '1512', 5)
      ]
    },
    invoiceFigures: {
      subtotal: 1020,
      discount: 102,
      tax: 45.9,
      cgst: 22.95,
      sgst: 22.95,
      total: 963.9,
      rowGst: [5, 5],
      rowTax: [28.8, 17.1]
    },
    checkout: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9 }
  },
  {
    name: 'Invoice matches checkout: #1004 SAVE10 on ₹2,240 applies the ₹150 cap',
    order: {
      id: 1004,
      coupon: 'SAVE10',
      items: [line('Groundnut oil', 1120, 2, '1508', 5)]
    },
    invoiceFigures: {
      subtotal: 2240,
      discount: 150,
      tax: 104.5,
      cgst: 52.25,
      sgst: 52.25,
      total: 2194.5,
      rowGst: [5],
      rowTax: [104.5]
    },
    checkout: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008 all 18% lines without a coupon',
    order: {
      id: 1008,
      coupon: '',
      items: [
        line('Tea', 140, 1, '0902', 18),
        line('Kokum syrup', 180, 2, '2106', 18)
      ]
    },
    invoiceFigures: {
      subtotal: 500,
      discount: 0,
      tax: 90,
      cgst: 45,
      sgst: 45,
      total: 590,
      rowGst: [18, 18],
      rowTax: [25.2, 64.8]
    },
    checkout: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590 }
  }
];

test('Invoice matches checkout totals and HSN GST for a capped SAVE10 order', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Groundnut oil', price: 1120, qty: 2, hsn: '1508' }
    ]
  };
  const figures = invoice.computeInvoiceFigures(order);
  const checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    {
      subtotal: figures.subtotal,
      discount: figures.discount,
      tax: figures.tax,
      cgst: figures.cgst,
      sgst: figures.sgst,
      total: figures.total,
      rowGst: figures.rows.map((row) => row.gstPercent),
      rowTax: figures.rows.map((row) => row.lineTax)
    },
    {
      subtotal: checkout.subtotal,
      discount: checkout.discount,
      tax: checkout.tax,
      cgst: checkout.cgst,
      sgst: checkout.sgst,
      total: checkout.total,
      rowGst: checkout.lines.map((line) => line.gstPercent),
      rowTax: checkout.lines.map((line) => line.tax)
    }
  );
});

for (const scenario of cases) {
  test(scenario.name, () => {
    const figures = invoice.computeInvoiceFigures(scenario.order);
    const checkout = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepEqual(
      {
        subtotal: figures.subtotal,
        discount: figures.discount,
        tax: figures.tax,
        cgst: figures.cgst,
        sgst: figures.sgst,
        total: figures.total,
        rowGst: figures.rows.map((row) => row.gstPercent),
        rowTax: figures.rows.map((row) => row.lineTax)
      },
      scenario.invoiceFigures
    );
    assert.deepEqual(
      {
        subtotal: checkout.subtotal,
        discount: checkout.discount,
        tax: checkout.tax,
        cgst: checkout.cgst,
        sgst: checkout.sgst,
        total: checkout.total
      },
      scenario.checkout
    );
  });
}

