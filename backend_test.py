#!/usr/bin/env python3
"""
Backend API Testing for Livestock Identification System (Senegal)
Tests all major endpoints and functionality
"""

import requests
import sys
import json
from datetime import datetime

class LivestockAPITester:
    def __init__(self, base_url="https://livestock-idapp.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        
        # Test credentials from requirements
        self.credentials = {
            "admin": {"email": "admin@direl.sn", "password": "password123"},
            "agent": {"email": "agent1@direl.sn", "password": "password123"},
            "eleveur": {"email": "eleveur1@email.sn", "password": "password123"},
            "collecteur": {"email": "collecteur@marche.sn", "password": "password123"},
            "abattoir": {"email": "abattoir@sogas.sn", "password": "password123"}
        }

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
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
            
            result = {
                "test_name": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "response_data": None,
                "error": None
            }
            
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    result["response_data"] = response.json()
                except:
                    result["response_data"] = response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    result["error"] = error_data
                    print(f"   Error: {error_data}")
                except:
                    result["error"] = response.text
                    print(f"   Error: {response.text}")

            self.test_results.append(result)
            return success, result.get("response_data", {})

        except Exception as e:
            print(f"❌ Failed - Exception: {str(e)}")
            result = {
                "test_name": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": None,
                "success": False,
                "response_data": None,
                "error": str(e)
            }
            self.test_results.append(result)
            return False, {}

    def test_login(self, role="admin"):
        """Test login and get token"""
        creds = self.credentials[role]
        success, response = self.run_test(
            f"Login as {role}",
            "POST",
            "auth/login",
            200,
            data=creds
        )
        if success and 'access_token' in response:
            self.token = response['access_token']
            print(f"   Token obtained for {role}")
            return True, response.get('user', {})
        return False, {}

    def test_seed_demo_data(self):
        """Test seeding demo data"""
        success, response = self.run_test(
            "Seed Demo Data",
            "POST",
            "seed-demo-data",
            200
        )
        return success

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        success, response = self.run_test(
            "Dashboard Statistics",
            "GET",
            "stats/dashboard",
            200
        )
        
        if success:
            required_fields = ['total_animals', 'active_animals', 'today_registrations', 'total_agents']
            for field in required_fields:
                if field not in response:
                    print(f"   ⚠️  Missing field: {field}")
                    return False
            print(f"   📊 Stats: {response.get('total_animals', 0)} animals, {response.get('total_agents', 0)} agents")
        
        return success

    def test_animals_crud(self):
        """Test animals CRUD operations"""
        # Get all animals
        success, animals = self.run_test(
            "Get All Animals",
            "GET",
            "animals",
            200
        )
        
        if not success:
            return False
            
        print(f"   📋 Found {len(animals)} animals")
        
        # Test filters
        success, filtered = self.run_test(
            "Get Animals by Status",
            "GET",
            "animals?status=active",
            200
        )
        
        return success

    def test_verification(self):
        """Test animal verification by boucle ID"""
        # Test with demo boucle ID
        test_boucle = "SN-LOT001-000001"
        success, response = self.run_test(
            f"Verify Animal {test_boucle}",
            "GET",
            f"verify/{test_boucle}",
            200
        )
        
        if success:
            if response.get('found'):
                print(f"   ✅ Animal found: {response.get('animal', {}).get('race', 'Unknown')}")
                print(f"   📍 Owner: {response.get('owner', {}).get('name', 'Unknown')}")
                print(f"   🔍 Compliant: {response.get('is_compliant', False)}")
            else:
                print(f"   ℹ️  Animal not found (expected for new system)")
        
        return success

    def test_users_management(self):
        """Test user management (admin only)"""
        success, users = self.run_test(
            "Get All Users",
            "GET",
            "users",
            200
        )
        
        if success:
            print(f"   👥 Found {len(users)} users")
            roles = {}
            for user in users:
                role = user.get('role', 'unknown')
                roles[role] = roles.get(role, 0) + 1
            print(f"   📊 Roles: {roles}")
        
        return success

    def test_boucles_management(self):
        """Test boucles management"""
        success, boucles = self.run_test(
            "Get All Boucles",
            "GET",
            "boucles",
            200
        )
        
        if success:
            print(f"   🏷️  Found {len(boucles)} boucles")
            statuses = {}
            for boucle in boucles:
                status = boucle.get('status', 'unknown')
                statuses[status] = statuses.get(status, 0) + 1
            print(f"   📊 Statuses: {statuses}")
        
        return success

    def test_declarations(self):
        """Test declarations functionality"""
        success, declarations = self.run_test(
            "Get All Declarations",
            "GET",
            "declarations",
            200
        )
        
        if success:
            print(f"   📝 Found {len(declarations)} declarations")
        
        return success

    def test_audit_logs(self):
        """Test audit logs (admin only)"""
        success, logs = self.run_test(
            "Get Audit Logs",
            "GET",
            "audit-logs?limit=10",
            200
        )
        
        if success:
            print(f"   📋 Found {len(logs)} audit log entries")
        
        return success

    def test_role_based_access(self):
        """Test different user roles"""
        results = {}
        
        for role in ["admin", "agent", "eleveur"]:
            print(f"\n🔐 Testing {role} role access...")
            login_success, user = self.test_login(role)
            results[role] = {
                "login": login_success,
                "user": user
            }
            
            if login_success:
                # Test dashboard access
                dashboard_success, _ = self.run_test(
                    f"Dashboard access as {role}",
                    "GET",
                    "stats/dashboard",
                    200
                )
                results[role]["dashboard"] = dashboard_success
                
                # Test animals access
                animals_success, _ = self.run_test(
                    f"Animals access as {role}",
                    "GET",
                    "animals",
                    200
                )
                results[role]["animals"] = animals_success
        
        return results

def main():
    print("🐄 Livestock Identification System - Backend API Testing")
    print("=" * 60)
    
    tester = LivestockAPITester()
    
    # Test 1: Seed demo data first
    print("\n📦 Step 1: Seeding demo data...")
    tester.test_seed_demo_data()
    
    # Test 2: Authentication
    print("\n🔐 Step 2: Testing authentication...")
    login_success, admin_user = tester.test_login("admin")
    if not login_success:
        print("❌ Login failed, stopping tests")
        return 1
    
    # Test 3: Dashboard stats
    print("\n📊 Step 3: Testing dashboard statistics...")
    tester.test_dashboard_stats()
    
    # Test 4: Animals management
    print("\n🐄 Step 4: Testing animals management...")
    tester.test_animals_crud()
    
    # Test 5: Verification system
    print("\n🔍 Step 5: Testing verification system...")
    tester.test_verification()
    
    # Test 6: User management
    print("\n👥 Step 6: Testing user management...")
    tester.test_users_management()
    
    # Test 7: Boucles management
    print("\n🏷️  Step 7: Testing boucles management...")
    tester.test_boucles_management()
    
    # Test 8: Declarations
    print("\n📝 Step 8: Testing declarations...")
    tester.test_declarations()
    
    # Test 9: Audit logs
    print("\n📋 Step 9: Testing audit logs...")
    tester.test_audit_logs()
    
    # Test 10: Role-based access
    print("\n🔐 Step 10: Testing role-based access...")
    role_results = tester.test_role_based_access()
    
    # Print final results
    print("\n" + "=" * 60)
    print("📊 FINAL RESULTS")
    print("=" * 60)
    print(f"Tests run: {tester.tests_run}")
    print(f"Tests passed: {tester.tests_passed}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run*100):.1f}%")
    
    # Print role access summary
    print("\n🔐 Role Access Summary:")
    for role, results in role_results.items():
        status = "✅" if results.get("login") else "❌"
        print(f"   {status} {role}: Login={results.get('login')}, Dashboard={results.get('dashboard')}, Animals={results.get('animals')}")
    
    # Save detailed results
    with open('/app/test_reports/backend_test_results.json', 'w') as f:
        json.dump({
            "timestamp": datetime.now().isoformat(),
            "summary": {
                "tests_run": tester.tests_run,
                "tests_passed": tester.tests_passed,
                "success_rate": tester.tests_passed/tester.tests_run*100 if tester.tests_run > 0 else 0
            },
            "role_access": role_results,
            "detailed_results": tester.test_results
        }, f, indent=2)
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())