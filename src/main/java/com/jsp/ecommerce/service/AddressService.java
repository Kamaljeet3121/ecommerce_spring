package com.jsp.ecommerce.service;

import com.jsp.ecommerce.dto.AddressCreationReq;
import com.jsp.ecommerce.dto.AddressResponse;
import com.jsp.ecommerce.dto.AddressUpdateReq;

import java.util.List;

public interface AddressService {
    AddressResponse createAddress(Long userId, AddressCreationReq req);

    List<AddressResponse> getAddresses(Long userId);

    AddressResponse updateAddress(Long userId, Long addressId, AddressUpdateReq req);

    void deleteAddress(Long userId, Long addressId);

    AddressResponse markAddressDefault(Long userId, Long addressId);
}
