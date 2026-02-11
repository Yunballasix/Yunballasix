import requests
import sys
import json
from datetime import datetime
import uuid

class BeumontClubAPITester:
    def __init__(self, base_url="https://street-style-shop-14.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.test_user_email = f"test_user_{datetime.now().strftime('%H%M%S')}@test.com"
        self.test_user_password = "TestPass123!"
        self.test_user_name = "Test User"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "name": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f", Expected: {expected_status}"
                try:
                    error_data = response.json()
                    details += f", Response: {error_data}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {}
            return None

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return None

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_seed_data(self):
        """Test seeding product data"""
        return self.run_test("Seed Product Data", "POST", "seed", 200)

    def test_user_registration(self):
        """Test user registration"""
        user_data = {
            "email": self.test_user_email,
            "password": self.test_user_password,
            "name": self.test_user_name,
            "phone": "+1234567890"
        }
        
        result = self.run_test("User Registration", "POST", "auth/register", 200, user_data)
        if result and 'token' in result:
            self.token = result['token']
            self.user_id = result['user']['id']
            return True
        return False

    def test_user_login(self):
        """Test user login"""
        login_data = {
            "email": self.test_user_email,
            "password": self.test_user_password
        }
        
        result = self.run_test("User Login", "POST", "auth/login", 200, login_data)
        if result and 'token' in result:
            self.token = result['token']
            self.user_id = result['user']['id']
            return True
        return False

    def test_get_user_profile(self):
        """Test getting user profile"""
        return self.run_test("Get User Profile", "GET", "auth/me", 200)

    def test_get_products(self):
        """Test getting all products"""
        result = self.run_test("Get All Products", "GET", "products", 200)
        if result and isinstance(result, list) and len(result) > 0:
            self.product_id = result[0]['id']  # Store first product ID for later tests
            return True
        return False

    def test_get_featured_products(self):
        """Test getting featured products"""
        return self.run_test("Get Featured Products", "GET", "products?featured=true", 200)

    def test_get_products_by_category(self):
        """Test filtering products by category"""
        return self.run_test("Get Products by Category", "GET", "products?category=hoodies", 200)

    def test_get_single_product(self):
        """Test getting a single product"""
        if hasattr(self, 'product_id'):
            return self.run_test("Get Single Product", "GET", f"products/{self.product_id}", 200)
        return False

    def test_get_categories(self):
        """Test getting product categories"""
        return self.run_test("Get Categories", "GET", "categories", 200)

    def test_get_cart(self):
        """Test getting user cart"""
        return self.run_test("Get User Cart", "GET", "cart", 200)

    def test_add_to_cart(self):
        """Test adding item to cart"""
        if hasattr(self, 'product_id'):
            cart_item = {
                "product_id": self.product_id,
                "quantity": 2,
                "size": "M",
                "color": "Black"
            }
            return self.run_test("Add to Cart", "POST", "cart/add", 200, cart_item)
        return False

    def test_update_cart_item(self):
        """Test updating cart item quantity"""
        if hasattr(self, 'product_id'):
            cart_item = {
                "product_id": self.product_id,
                "quantity": 3,
                "size": "M",
                "color": "Black"
            }
            return self.run_test("Update Cart Item", "PUT", "cart/update", 200, cart_item)
        return False

    def test_create_review(self):
        """Test creating a product review"""
        if hasattr(self, 'product_id'):
            review_data = {
                "product_id": self.product_id,
                "rating": 5,
                "comment": "Excellent product! Great quality and fit."
            }
            return self.run_test("Create Product Review", "POST", "reviews", 200, review_data)
        return False

    def test_get_product_reviews(self):
        """Test getting product reviews"""
        if hasattr(self, 'product_id'):
            return self.run_test("Get Product Reviews", "GET", f"reviews/{self.product_id}", 200)
        return False

    def test_create_order(self):
        """Test creating an order"""
        if hasattr(self, 'product_id'):
            order_data = {
                "items": [{
                    "product_id": self.product_id,
                    "product_name": "Test Product",
                    "price": 100.00,
                    "quantity": 1,
                    "size": "M",
                    "color": "Black",
                    "image": "https://example.com/image.jpg"
                }],
                "shipping_address": {
                    "fullName": "Test User",
                    "address": "123 Test St",
                    "city": "Test City",
                    "state": "TS",
                    "zipCode": "12345",
                    "country": "Brasil"
                },
                "total": 115.00
            }
            result = self.run_test("Create Order", "POST", "orders", 200, order_data)
            if result and 'id' in result:
                self.order_id = result['id']
                return True
        return False

    def test_get_user_orders(self):
        """Test getting user orders"""
        return self.run_test("Get User Orders", "GET", "orders", 200)

    def test_get_single_order(self):
        """Test getting a single order"""
        if hasattr(self, 'order_id'):
            return self.run_test("Get Single Order", "GET", f"orders/{self.order_id}", 200)
        return False

    def test_create_checkout_session(self):
        """Test creating Stripe checkout session"""
        if hasattr(self, 'order_id'):
            checkout_data = {
                "order_id": self.order_id,
                "origin_url": "https://street-style-shop-14.preview.emergentagent.com"
            }
            result = self.run_test("Create Checkout Session", "POST", "payments/checkout", 200, checkout_data)
            if result and 'url' in result and 'session_id' in result:
                self.session_id = result['session_id']
                return True
        return False

    def test_remove_from_cart(self):
        """Test removing item from cart"""
        if hasattr(self, 'product_id'):
            return self.run_test("Remove from Cart", "DELETE", f"cart/remove/{self.product_id}?size=M&color=Black", 200)
        return False

    def test_clear_cart(self):
        """Test clearing cart"""
        return self.run_test("Clear Cart", "DELETE", "cart/clear", 200)

    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("🚀 Starting Beumont Club API Tests...")
        print(f"📍 Testing against: {self.base_url}")
        print("=" * 60)

        # Test basic endpoints
        self.test_root_endpoint()
        self.test_seed_data()

        # Test authentication
        if self.test_user_registration():
            self.test_get_user_profile()
        
        # Test products
        if self.test_get_products():
            self.test_get_featured_products()
            self.test_get_products_by_category()
            self.test_get_single_product()
            self.test_get_categories()

        # Test cart functionality (requires auth)
        if self.token:
            self.test_get_cart()
            if self.test_add_to_cart():
                self.test_update_cart_item()
            
            # Test reviews
            self.test_create_review()
            self.test_get_product_reviews()
            
            # Test orders
            if self.test_create_order():
                self.test_get_user_orders()
                self.test_get_single_order()
                
                # Test payments
                self.test_create_checkout_session()
            
            # Clean up cart
            self.test_remove_from_cart()
            self.test_clear_cart()

        # Print summary
        print("=" * 60)
        print(f"📊 Tests completed: {self.tests_passed}/{self.tests_run}")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success rate: {success_rate:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return 1

def main():
    tester = BeumontClubAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())