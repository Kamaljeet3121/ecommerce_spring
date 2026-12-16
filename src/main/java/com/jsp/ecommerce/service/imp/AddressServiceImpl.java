package com.jsp.ecommerce.service.imp;

import com.jsp.ecommerce.dto.AddressCreationReq;
import com.jsp.ecommerce.dto.AddressResponse;
import com.jsp.ecommerce.dto.AddressUpdateReq;
import com.jsp.ecommerce.entity.Address;
import com.jsp.ecommerce.entity.User;
import com.jsp.ecommerce.exception.AddressNotFound;
import com.jsp.ecommerce.exception.ForbiddenException;
import com.jsp.ecommerce.repository.AddressRepository;
import com.jsp.ecommerce.service.AddressService;
import com.jsp.ecommerce.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AddressServiceImpl implements AddressService {

    private final UserService userService;
    private final AddressRepository addressRepository;

    @Override
    @Transactional
    public AddressResponse createAddress(Long userId, AddressCreationReq req) {
        User user = userService.findById(userId);
        List<Address> existing = addressRepository.findByUserId(userId);

        boolean shouldBeDefault = req.isDefault() || existing.isEmpty();
        if (shouldBeDefault) {
            clearExistingDefault(userId);
        }

        Address address = Address.builder()
                .street(req.getStreet())
                .city(req.getCity())
                .state(req.getState())
                .pincode(req.getPincode())
                .country(req.getCountry())
                .isDefault(shouldBeDefault)
                .user(user)
                .build();

        return toResponse(addressRepository.save(address));
    }

    @Override
    public List<AddressResponse> getAddresses(Long userId) {
        return addressRepository.findByUserId(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public AddressResponse updateAddress(Long userId, Long addressId, AddressUpdateReq req) {
        Address address = findOwnedAddress(userId, addressId);

        address.setStreet(req.getStreet());
        address.setCity(req.getCity());
        address.setState(req.getState());
        address.setPincode(req.getPincode());
        address.setCountry(req.getCountry());

        if (Boolean.TRUE.equals(req.getIsDefault())) {
            clearExistingDefault(userId);
            address.setDefault(true);
        } else if (Boolean.FALSE.equals(req.getIsDefault())) {
            address.setDefault(false);
        }

        return toResponse(addressRepository.save(address));
    }

    @Override
    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        Address address = findOwnedAddress(userId, addressId);
        addressRepository.delete(address);
    }

    @Override
    @Transactional
    public AddressResponse markAddressDefault(Long userId, Long addressId) {
        Address address = findOwnedAddress(userId, addressId);
        clearExistingDefault(userId);
        address.setDefault(true);
        return toResponse(addressRepository.save(address));
    }

    private Address findOwnedAddress(Long userId, Long addressId) {
        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new AddressNotFound("Address with id " + addressId + " not found"));
        if (!address.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You do not have permission to access this address");
        }
        return address;
    }

    private void clearExistingDefault(Long userId) {
        addressRepository.findByUserIdAndIsDefaultTrue(userId).ifPresent(oldDefault -> {
            oldDefault.setDefault(false);
            addressRepository.save(oldDefault);
        });
    }

    private AddressResponse toResponse(Address address) {
        return AddressResponse.builder()
                .id(address.getId())
                .street(address.getStreet())
                .city(address.getCity())
                .state(address.getState())
                .pincode(address.getPincode())
                .country(address.getCountry())
                .isDefault(address.isDefault())
                .build();
    }
}
