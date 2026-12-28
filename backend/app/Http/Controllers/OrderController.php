<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    // Only the authenticated Nuxt server supplies catalog-validated designs and quotes.
    public function store(Request $request)
    {
        $data = $request->validate([
            'id' => ['required', 'regex:/^[0-9a-f]{24}$/'],
            'customer' => 'required|array:name,email,phone,address,delivery,notes',
            'customer.name' => 'required|string|max:120',
            'customer.email' => 'required|email|max:254',
            'customer.phone' => 'required|string|max:40',
            'customer.address' => 'required|string|max:600',
            'customer.delivery' => 'required|in:standard,express',
            'customer.notes' => 'present|nullable|string|max:1500',
            'items' => 'required|array|list|min:1|max:40',
            'items.*.config' => 'required|array',
            'items.*.config.product' => 'required|in:name-keychain,clicker',
            'items.*.price' => 'required|array',
            'items.*.price.subtotal' => 'required|numeric|min:0',
            'shipping' => 'required|numeric|min:0',
            'total' => 'required|numeric|min:0',
        ]);
        // Preserve the full design and line breakdown beyond the fields validated above.
        $data['items'] = $request->input('items');
        $sum = collect($data['items'])->sum('price.subtotal') + $data['shipping'];
        abort_if(round($sum * 100) !== round($data['total'] * 100), 409);

        // A retried checkout must never overwrite a reviewed order.
        $order = Order::firstOrCreate(['id' => $data['id']], $data);

        return ['id' => $order->id];
    }

    public function index(Request $request)
    {
        $request->validate(['offset' => 'integer|min:0|max:2147483647']);

        return Order::latest()->orderByDesc('id')->offset($request->integer('offset'))->limit(20)->get();
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'id' => ['required', 'regex:/^[0-9a-f]{24}$/'],
            'status' => ['required', Rule::in(['Pending review', 'Approved', 'In production', 'Completed', 'Cancelled'])],
        ]);
        $order = Order::findOrFail($data['id']);
        $order->status = $data['status'];
        $order->save();

        return ['status' => $order->status];
    }
}
