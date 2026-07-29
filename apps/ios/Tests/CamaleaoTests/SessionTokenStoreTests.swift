import XCTest
@testable import Camaleao

final class SessionTokenStoreTests: XCTestCase {
    override func tearDown() {
        SessionTokenStore.shared.token = nil
        super.tearDown()
    }

    func testRoundTripsTokenThroughKeychain() {
        let store = SessionTokenStore.shared
        XCTAssertNil(store.token)

        store.token = "abc123.signature"
        XCTAssertEqual(store.token, "abc123.signature")

        store.token = nil
        XCTAssertNil(store.token)
    }
}
