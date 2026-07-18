// SPDX-License-Identifier: MIT
pragma solidity >=0.7.0 <0.9.0;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";

contract SimpleNFT is ERC721 {
    uint256 private _tokenIdCounter;

    constructor() ERC721("SimpleNFT", "SNFT") {}

    function mint(address to) public {
        uint256 tokenId = _tokenIdCounter++;
        _mint(to, tokenId);
    }

    function mintBatch(address to, uint256 count) public {
        for (uint256 i = 0; i < count; i++) {
            mint(to);
        }
    }
}