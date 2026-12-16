package com.jsp.ecommerce.controller;

import com.jsp.ecommerce.dto.AddressCreationReq;
import com.jsp.ecommerce.dto.AddressResponse;
import com.jsp.ecommerce.dto.AddressUpdateReq;
import com.jsp.ecommerce.security.SecurityUtils;
import com.jsp.ecommerce.service.AddressService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Addresses", description = "Manage current user's shipping addresses")
public class AddressController {

    private final AddressService addressService;

    @PostMapping
    @Operation(summary = "Add a new address")
    public ResponseEntity<AddressResponse> createAddress(@RequestBody @Valid AddressCreationReq request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(addressService.createAddress(SecurityUtils.getCurrentUserId(), request));
    }

    @GetMapping
    @Operation(summary = "Get my addresses")
    public ResponseEntity<List<AddressResponse>> getMyAddresses() {
        return ResponseEntity.ok(addressService.getAddresses(SecurityUtils.getCurrentUserId()));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an address")
    public ResponseEntity<AddressResponse> updateAddress(
            @PathVariable Long id,
            @RequestBody @Valid AddressUpdateReq request
    ) {
        return ResponseEntity.ok(addressService.updateAddress(SecurityUtils.getCurrentUserId(), id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an address")
    public ResponseEntity<Void> deleteAddress(@PathVariable Long id) {
        addressService.deleteAddress(SecurityUtils.getCurrentUserId(), id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/default")
    @Operation(summary = "Mark an address as default")
    public ResponseEntity<AddressResponse> markDefault(@PathVariable Long id) {
        return ResponseEntity.ok(addressService.markAddressDefault(SecurityUtils.getCurrentUserId(), id));
    }
}
