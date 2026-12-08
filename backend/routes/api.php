
<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\API\AuthController;

use App\Http\Controllers\API\V1\CartController;
use App\Http\Controllers\API\V1\ProductController;
use App\Http\Controllers\API\V1\CategoryController;
use App\Http\Controllers\API\V1\OrderController;

use App\Http\Controllers\API\V1\Admin\CustomerController;
use App\Http\Controllers\API\V1\Admin\AdminOrderController;


/*
|--------------------------------------------------------------------------
| Authentication API
|--------------------------------------------------------------------------
*/

Route::prefix('auth')->group(function () {

    // Public authentication routes
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    // Protected authentication routes
    Route::middleware('auth:sanctum')->group(function () {

        Route::post('/logout', [AuthController::class, 'logout']);

        Route::get('/me', [AuthController::class, 'me']);

        Route::put('/profile', [AuthController::class, 'updateProfile']);

        Route::put('/change-password', [
            AuthController::class,
            'changePassword'
        ]);

    });

});


/*
|--------------------------------------------------------------------------
| Cart API V1
|--------------------------------------------------------------------------
|
| All cart routes require authentication.
|
*/

Route::prefix('v1/cart')
    ->middleware('auth:sanctum')
    ->controller(CartController::class)
    ->group(function () {

        Route::get('/', 'index');

        Route::post('/merge', 'merge');

        Route::post('/items', 'store');

        Route::patch('/items/{product}', 'update');

        Route::delete('/items/{product}', 'destroy');

        Route::delete('/', 'clear');

        Route::get('/{cart}', 'show');

    });


/*
|--------------------------------------------------------------------------
| Customer Order API V1
|--------------------------------------------------------------------------
|
| Customers can only access their own orders.
|
*/

Route::prefix('v1/orders')
    ->middleware('auth:sanctum')
    ->controller(OrderController::class)
    ->group(function () {

        // Checkout
        Route::post('/checkout', 'store');

        // Customer order history
        Route::get('/', 'index');

        // Customer single order
        Route::get('/{order}', 'show');

        // Cancel customer's own pending/processing order
        Route::patch('/{order}/cancel', 'cancel');

    });

/*
|--------------------------------------------------------------------------
| Product API V1
|--------------------------------------------------------------------------
|
| Public product browsing.
| Authenticated users can manage products.
|
*/

Route::prefix('v1')->group(function () {

    // Public product routes
    Route::get('/products', [ProductController::class, 'index']);

    Route::get('/products/{product}', [ProductController::class, 'show']);

    // Protected product management
    Route::middleware('auth:sanctum')->group(function () {

        Route::post('/products', [ProductController::class, 'store']);

        Route::put('/products/{product}', [ProductController::class, 'update']);

        Route::delete('/products/{product}', [ProductController::class, 'destroy']);

    });

});


/*
|--------------------------------------------------------------------------
| Category API V1
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {

    // Public categories
    Route::get('/categories', [CategoryController::class, 'index']);

    // Protected category management
    Route::middleware('auth:sanctum')->group(function () {

        Route::post('/categories', [CategoryController::class, 'store']);

        Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);

    });

});


/*
|--------------------------------------------------------------------------
| Admin API V1
|--------------------------------------------------------------------------
|
| Only authenticated administrators can access these routes.
|
*/

Route::prefix('v1/admin')
    ->middleware(['auth:sanctum', 'admin'])
    ->group(function () {

        /*
        |--------------------------------------------------------------------------
        | Customer Management
        |--------------------------------------------------------------------------
        */

        // Get all customers
        Route::get('/customers', [
            CustomerController::class,
            'index'
        ]);

        // Verify customer email
        Route::patch('/customers/{customer}/verify-email', [
            CustomerController::class,
            'verifyEmail'
        ]);


        /*
        |--------------------------------------------------------------------------
        | Order Management
        |--------------------------------------------------------------------------
        */

        // Get all customer orders
        Route::get('/orders', [
            AdminOrderController::class,
            'index'
        ]);

        // Get individual order
        Route::get('/orders/{order}', [
            AdminOrderController::class,
            'show'
        ]);

        // Update order status
        Route::patch('/orders/{order}/status', [
            AdminOrderController::class,
            'updateStatus'
        ]);

        // Cancel customer order
        Route::patch('/orders/{order}/cancel', [
            AdminOrderController::class,
            'cancel'
        ]);

    });